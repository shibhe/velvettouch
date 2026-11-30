import { NO_ERRORS_SCHEMA } from '@angular/core';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import {
  AdvertiserService,
  AuthService,
  BillingService,
  CommonService,
  DirectoryService,
  EliteService,
  EngagementService,
  EscortToolsService,
  InteractiveService,
  NavMenuService,
  PlatformExtrasService,
  PremiumService,
  PremiumSubscriptionService,
  RealtimeService,
  RoleFeaturesService,
  RoleService,
  ToastService,
  TrustSafetyService,
} from '../services';

export const SHARED_TEST_IMPORTS = [
  HttpClientTestingModule,
  RouterTestingModule,
  FormsModule,
  ReactiveFormsModule,
];

export const MOCK_STORE = {
  select: () => of({}),
  pipe: () => of({}),
  subscribe: (observerOrNext?: any) => of({ loggedInUser: {} }).subscribe(observerOrNext),
  dispatch: () => {},
};

export const MOCK_ACTIVATED_ROUTE = {
  params: of({ id: '1', slug: 'demo' }),
  queryParams: of({}),
  data: of({ title: 'VelvetTouch', escortDetails: { response: [] }, escorts: { response: [] } }),
  snapshot: {
    params: { id: '1', slug: 'demo' },
    queryParams: {},
    paramMap: { get: () => '1' },
    queryParamMap: { get: () => null },
    data: { title: 'VelvetTouch', escortDetails: { response: [] }, escorts: { response: [] } },
  },
};

export const SHARED_TEST_PROVIDERS = [
  { provide: Store, useValue: MOCK_STORE },
  { provide: ActivatedRoute, useValue: MOCK_ACTIVATED_ROUTE },
  { provide: NgbActiveModal, useValue: { close: () => {}, dismiss: () => {} } },
  { provide: NgbModal, useValue: { open: () => ({ componentInstance: {}, result: Promise.resolve() }) } },
  CommonService,
  AuthService,
  RoleService,
  NavMenuService,
  ToastService,
  TrustSafetyService,
  DirectoryService,
  AdvertiserService,
  BillingService,
  EngagementService,
  PlatformExtrasService,
  RoleFeaturesService,
  PremiumService,
  PremiumSubscriptionService,
  EliteService,
  EscortToolsService,
  InteractiveService,
  RealtimeService,
];

export const SHARED_TEST_SCHEMAS = [NO_ERRORS_SCHEMA];
