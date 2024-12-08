import {
  Component,
  OnInit,
  ChangeDetectorRef,
  HostListener,
} from '@angular/core';
import { Router, ActivatedRoute, NavigationEnd } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { filter, map, mergeMap } from 'rxjs/operators';
import { PopUpModule } from './shared/services';
import { Store } from '@ngrx/store';
import { action } from './shared/configs/store';
import { homeMenu } from './shared/model';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit {
  homeMenu = homeMenu;
  constructor(
    private router: Router,
    private activeRouter: ActivatedRoute,
    private title: Title,
    private _store: Store
  ) {
    const savedToken = JSON.parse(localStorage.getItem('appState') || '{}');
    if (savedToken)
      this._store.dispatch(
        action({
          token: savedToken?.token,
          nickName: savedToken.nickName,
          phoneNumber: savedToken.phoneNumber,
          role: savedToken.id,
          id: savedToken.id,
          isActive: savedToken.isActive
        })
      );
    this.setTitleAndHeading();
    // this.getLocation();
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
            console.log('Latitude: ' + position);
          }
        },
        (error) => console.log(error)
      );
    } else {
      alert('Geolocation is not supported by this browser.');
    }
  }

  // @HostListener('contextmenu', ['$event'])
  onRightClick(event: any) {
    // event.preventDefault();
  }
}
