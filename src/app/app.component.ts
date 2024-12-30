import { Component, OnInit, HostListener } from '@angular/core';
import { Router, ActivatedRoute, NavigationEnd } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { filter, map, mergeMap } from 'rxjs/operators';
import { Store } from '@ngrx/store';
import { action } from './shared/configs/store';
import { homeMenu } from './shared/model';
import { environment } from 'src/environment/environment';
import { AuthService } from './shared/services';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit {
  homeMenu = homeMenu;
  savedToken: any;
  constructor(
    private router: Router,
    private activeRouter: ActivatedRoute,
    private title: Title,
    private _store: Store,
    private authService: AuthService
  ) {
    this.savedToken = JSON.parse(localStorage.getItem('appState') || '{}');
    if (this.savedToken)
      this._store.dispatch(
        action({
          token: this.savedToken?.token,
          nickName: this.savedToken.nickName,
          phoneNumber: this.savedToken.phoneNumber,
          role: this.savedToken.role,
          id: this.savedToken.id,
          isActive: this.savedToken.isActive,
          userType: this.savedToken.userType,
        })
      );
    this.setTitleAndHeading();
  }

  ngOnInit(): void {}

  setTitleAndHeading() {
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
        this.title.setTitle(event['title']);
      });
  }

  setAppHeadings() {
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
        this.title.setTitle(event['title']);
      });
  }

  getLocation() {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          if (position) {
          }
        },
        (error) => console.log(error)
      );
    } else {
      alert('Geolocation is not supported by this browser.');
    }
  }

  @HostListener('contextmenu', ['$event'])
  onRightClick(event: any) {
    if (environment.production) event.preventDefault();
  }
}
