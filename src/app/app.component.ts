import { Component, OnInit, OnDestroy, HostListener } from '@angular/core';
import { Router, ActivatedRoute, NavigationEnd } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { Subscription } from 'rxjs';
import { filter, map, mergeMap } from 'rxjs/operators';
import { Store } from '@ngrx/store';
import {
  APP_STATE_STORAGE_KEY,
  clearUserSession,
  readPersistedAppState,
  setLowDataMode,
  setUserDetails,
} from './shared/configs/store';
import { homeMenu, normalizeRoleType } from './shared/model';
import { environment } from 'src/environment/environment';
import {
  FeatureEntitlementCheck,
  InteractiveService,
  PlatformExtrasService,
  PremiumSubscriptionService,
  RealtimeEventPayload,
  RealtimeService,
  RoleFeaturesService,
  VideoCallSessionItem,
} from './shared/services';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit, OnDestroy {
  homeMenu = homeMenu;
  savedToken: any;
  lowDataMode = false;
  maintenanceMode = false;
  maintenanceMessage = '';
  liveAlert: RealtimeEventPayload | null = null;
  upgradePrompt: FeatureEntitlementCheck | null = null;
  incomingCall: VideoCallSessionItem | null = null;
  activeIncomingCall: VideoCallSessionItem | null = null;
  private lastEscapeTs = 0;
  private subs = new Subscription();
  private alertTimer: any;

  constructor(
    private router: Router,
    private activeRouter: ActivatedRoute,
    private title: Title,
    private _store: Store,
    private platformExtras: PlatformExtrasService,
    private roleFeaturesService: RoleFeaturesService,
    private realtimeService: RealtimeService,
    private interactiveService: InteractiveService,
    private subscriptionService: PremiumSubscriptionService
  ) {
    this.lowDataMode = this.platformExtras.isLowDataMode;
    this._store.dispatch(setLowDataMode({ enabled: this.lowDataMode }));
    this.subs.add(
      this.platformExtras.lowDataMode$.subscribe((enabled) => {
        this.lowDataMode = enabled;
        this._store.dispatch(setLowDataMode({ enabled }));
      })
    );
    const persisted = readPersistedAppState();
    this.savedToken = persisted || {};
    if (persisted?.token) {
      this._store.dispatch(
        setUserDetails({
          token: persisted.token,
          nickName: persisted.nickName || '',
          phoneNumber: persisted.phoneNumber || '',
          role: normalizeRoleType(persisted.role) || persisted.role || '',
          id: persisted.id,
          isActive: persisted.isActive,
          userType: persisted.userType || '',
        })
      );
      this.realtimeService.connect(persisted.token);
    }
    this.setTitleAndHeading();
  }

  @HostListener('window:storage', ['$event'])
  onStorageSync(event: StorageEvent): void {
    if (event.key !== APP_STATE_STORAGE_KEY) return;
    const latest = readPersistedAppState();
    if (!latest?.token) {
      this._store.dispatch(clearUserSession());
      this.realtimeService.disconnect();
      return;
    }
    this._store.dispatch(
      setUserDetails({
        token: latest.token,
        nickName: latest.nickName || '',
        phoneNumber: latest.phoneNumber || '',
        role: normalizeRoleType(latest.role) || latest.role || '',
        id: latest.id,
        isActive: latest.isActive,
        userType: latest.userType || '',
      })
    );
    this.realtimeService.connect(latest.token);
  }

  ngOnInit(): void {
    this.subs.add(
      this.roleFeaturesService.getPublicSystemConfig().subscribe({
        next: (res) => {
          if (res?.response) {
            this.maintenanceMode = !!res.response.maintenanceMode;
            this.maintenanceMessage = res.response.maintenanceMessage || '';
          }
        },
        error: () => {},
      })
    );

    this.subs.add(
      this.realtimeService.events$.subscribe((ev) => {
        if (!ev) return;
        if (ev.eventType === 'VIDEO_CALL_RING' && ev.data?.callSessionId) {
          this.incomingCall = ev.data as VideoCallSessionItem;
          return;
        }
        this.liveAlert = ev;
        if (this.alertTimer) {
          clearTimeout(this.alertTimer);
        }
        if (ev.eventType !== 'SAFETY_ALERT') {
          this.alertTimer = setTimeout(() => (this.liveAlert = null), 8000);
        }
      })
    );

    this.subs.add(
      this.subscriptionService.upgradePrompt$.subscribe((prompt) => {
        this.upgradePrompt = prompt;
      })
    );
  }

  dismissUpgradePrompt(): void {
    this.subscriptionService.dismissUpgradePrompt();
  }

  goToSubscriptionBilling(): void {
    this.subscriptionService.dismissUpgradePrompt();
    this.router.navigate(['/user/escort/billing']);
  }

  acceptIncomingCall(): void {
    if (!this.incomingCall) return;
    const call = this.incomingCall;
    this.interactiveService.respondToCall(call.callSessionId, true).subscribe({
      next: (res) => {
        this.incomingCall = null;
        if (res?.success && res.response) {
          this.activeIncomingCall = res.response;
        }
      },
      error: () => {
        this.incomingCall = null;
      },
    });
  }

  declineIncomingCall(): void {
    if (!this.incomingCall) return;
    const call = this.incomingCall;
    this.incomingCall = null;
    this.interactiveService.respondToCall(call.callSessionId, false).subscribe();
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
    if (this.alertTimer) {
      clearTimeout(this.alertTimer);
    }
    this.realtimeService.disconnect();
  }

  dismissLiveAlert(): void {
    this.liveAlert = null;
  }

  setTitleAndHeading() {
    this.subs.add(
      this.router.events
        .pipe(filter((event) => event instanceof NavigationEnd))
        .pipe(map(() => this.activeRouter))
        .pipe(
          map((route) => {
            while (route.firstChild) {
              route = route.firstChild;
            }
            return route;
          })
        )
        .pipe(filter((route) => route.outlet === 'primary'))
        .pipe(mergeMap((route) => route.data))
        .subscribe((event) => {
          if (event['title']) {
            this.title.setTitle(event['title']);
          }
        })
    );
  }

  @HostListener('contextmenu', ['$event'])
  onRightClick(event: any) {
    if (environment.production) event.preventDefault();
  }

  @HostListener('window:keydown.escape')
  onEscapeKey() {
    const now = Date.now();
    if (now - this.lastEscapeTs < 700) {
      this.quickExit();
    }
    this.lastEscapeTs = now;
  }

  toggleLowDataMode(): void {
    this.platformExtras.toggleLowDataMode();
  }

  quickExit(): void {
    this.platformExtras.quickExit();
  }
}
