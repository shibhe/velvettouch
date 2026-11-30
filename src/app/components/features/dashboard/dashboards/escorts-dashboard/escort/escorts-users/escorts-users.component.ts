import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { genderList } from 'src/app/shared/model';
import {
  AdvertiserService,
  AgencyMemberItem,
  AgencyProfileItem,
  DirectoryService,
  LocationCity,
  LocationProvince,
  PremiumService,
} from 'src/app/shared/services';

@Component({
  selector: 'oln-escorts-users',
  templateUrl: './escorts-users.component.html',
  styleUrls: ['./escorts-users.component.scss'],
})
export class EscortsUsersComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  agency: AgencyProfileItem | null = null;
  agencyPool: any = null;
  agencyForm: FormGroup;
  memberForm: FormGroup;
  provinces: LocationProvince[] = [];
  cities: LocationCity[] = [];
  genderList = genderList;

  savingAgency = false;
  addingMember = false;
  boostingMemberId: number | null = null;
  feedbackMessage = '';
  feedbackSuccess = true;

  constructor(
    private fb: FormBuilder,
    private advertiserService: AdvertiserService,
    private directoryService: DirectoryService,
    private premiumService: PremiumService
  ) {
    this.agencyForm = this.fb.group({
      agencyName: ['', [Validators.required, Validators.maxLength(100)]],
      contactPhone: ['', [Validators.maxLength(25)]],
      province: [''],
      city: [''],
      operatingHours: [''],
      description: ['', [Validators.maxLength(500)]],
    });

    this.memberForm = this.fb.group({
      displayName: ['', [Validators.required, Validators.maxLength(60)]],
      age: [18, [Validators.required, Validators.min(18), Validators.max(99)]],
      genderId: [''],
      canTravel: [false],
      aboutMe: ['', [Validators.maxLength(300)]],
    });
  }

  ngOnInit(): void {
    this.directoryService
      .getLocations()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.provinces = res?.response || [];
          this.syncCities();
        },
      });
    this.loadAgency();
  }

  loadAgency(): void {
    this.advertiserService
      .getMyAgency()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.agency = res?.response || null;
          if (this.agency?.agencyId) {
            this.agencyForm.patchValue({
              agencyName: this.agency.agencyName,
              contactPhone: this.agency.contactPhone || '',
              province: this.agency.province || '',
              city: this.agency.city || '',
              operatingHours: this.agency.operatingHours || '',
              description: this.agency.description || '',
            });
            this.syncCities();
          }
        },
      });

    this.premiumService
      .getAgencyLeaderboard()
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        this.agencyPool = res?.response || null;
      });
  }

  boostMember(member: AgencyMemberItem): void {
    this.boostingMemberId = member.agencyMemberId;
    this.premiumService
      .boostAgencyMember(member.agencyMemberId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.boostingMemberId = null;
          this.feedbackSuccess = !!res?.success;
          this.feedbackMessage =
            res?.message || `Boosted ${member.displayName}!`;
          this.loadAgency();
        },
        error: (err) => {
          this.boostingMemberId = null;
          this.feedbackSuccess = false;
          this.feedbackMessage =
            err?.error?.message || 'Unable to boost member from agency pool.';
        },
      });
  }

  syncCities(): void {
    const prov = this.agencyForm.get('province')?.value;
    const match = this.provinces.find((p) => p.province === prov);
    this.cities = match ? match.cities : [];
  }

  saveAgency(): void {
    if (this.agencyForm.invalid) {
      this.agencyForm.markAllAsTouched();
      return;
    }
    this.savingAgency = true;
    this.advertiserService
      .upsertMyAgency(this.agencyForm.value)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.savingAgency = false;
          this.feedbackSuccess = !!res?.success;
          this.feedbackMessage = res?.success
            ? 'Agency profile saved.'
            : res?.message || 'Unable to save agency profile.';
          if (res?.response) {
            this.agency = res.response;
          }
        },
        error: (err) => {
          this.savingAgency = false;
          this.feedbackSuccess = false;
          this.feedbackMessage =
            err?.error?.message || 'Unable to save agency profile.';
        },
      });
  }

  addMember(): void {
    if (this.memberForm.invalid) {
      this.memberForm.markAllAsTouched();
      return;
    }
    this.addingMember = true;
    const v = this.memberForm.value;
    this.advertiserService
      .addAgencyMember({
        displayName: v.displayName,
        age: Number(v.age),
        genderId: v.genderId ? Number(v.genderId) : null,
        canTravel: !!v.canTravel,
        aboutMe: v.aboutMe,
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.addingMember = false;
          this.feedbackSuccess = !!res?.success;
          this.feedbackMessage = res?.message || 'Member added.';
          if (res?.success) {
            this.memberForm.reset({ age: 18, canTravel: false });
            this.loadAgency();
          }
        },
        error: (err) => {
          this.addingMember = false;
          this.feedbackSuccess = false;
          this.feedbackMessage =
            err?.error?.message || 'Unable to add member.';
        },
      });
  }

  toggleMemberAvailable(member: AgencyMemberItem): void {
    this.advertiserService
      .toggleAgencyMemberAvailability(member.agencyMemberId, !member.isAvailable)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          if (res?.success && res.response) {
            member.isAvailable = res.response.isAvailable;
          }
        },
      });
  }

  deleteMember(member: AgencyMemberItem): void {
    if (!confirm(`Remove ${member.displayName} from your agency roster?`)) return;
    this.advertiserService
      .deleteAgencyMember(member.agencyMemberId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          if (res?.success && this.agency) {
            this.agency.members = this.agency.members.filter(
              (m) => m.agencyMemberId !== member.agencyMemberId
            );
          }
        },
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
