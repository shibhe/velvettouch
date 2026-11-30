import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Store } from '@ngrx/store';
import { isAdminShellRole, isEscortShellRole } from 'src/app/shared/model';

@Component({
  selector: 'oln-dashboard-main',
  templateUrl: './dashboard-main.component.html',
  styleUrls: ['./dashboard-main.component.scss'],
})
export class DashboardMainComponent implements OnInit {
  user: any = null;

  constructor(private store: Store, private activatedRoute: ActivatedRoute) {
    this.store.subscribe((user: any) => {
      this.user = {
        ...user?.state,
        ...this.activatedRoute?.snapshot?.data['info'],
      };
    });
  }

  get showAdminDashboard(): boolean {
    return isAdminShellRole(this.user?.role);
  }

  get showEscortDashboard(): boolean {
    return isEscortShellRole(this.user?.role);
  }

  ngOnInit(): void {}
}
