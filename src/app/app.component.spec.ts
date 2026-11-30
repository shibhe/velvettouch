import { NO_ERRORS_SCHEMA } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { Store } from '@ngrx/store';
import { BehaviorSubject, of } from 'rxjs';
import { AppComponent } from './app.component';
import {
  InteractiveService,
  PlatformExtrasService,
  PremiumSubscriptionService,
  RealtimeService,
  RoleFeaturesService,
} from './shared/services';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      declarations: [AppComponent],
      schemas: [NO_ERRORS_SCHEMA],
      providers: [
        { provide: Store, useValue: { dispatch: () => {}, pipe: () => of({}) } },
        {
          provide: PlatformExtrasService,
          useValue: {
            isLowDataMode: false,
            lowDataMode$: new BehaviorSubject(false).asObservable(),
            toggleLowDataMode: () => true,
            quickExit: () => {},
          },
        },
        {
          provide: RoleFeaturesService,
          useValue: {
            getPublicSystemConfig: () => of({ success: true, response: { maintenanceMode: false, maintenanceMessage: '' } }),
          },
        },
        {
          provide: RealtimeService,
          useValue: {
            events$: new BehaviorSubject<any>(null).asObservable(),
            connect: () => {},
            disconnect: () => {},
          },
        },
        {
          provide: InteractiveService,
          useValue: {
            respondToCall: () => of({ success: true }),
          },
        },
        {
          provide: PremiumSubscriptionService,
          useValue: {
            upgradePrompt$: new BehaviorSubject<any>(null).asObservable(),
            dismissUpgradePrompt: () => {},
          },
        },
      ],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });
});
