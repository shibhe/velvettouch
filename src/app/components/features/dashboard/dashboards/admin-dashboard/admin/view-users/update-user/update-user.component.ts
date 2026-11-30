import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { RoleDto } from 'src/app/shared/model';
import { CommonService, RoleService } from 'src/app/shared/services';

@Component({
  selector: 'oln-update-user',
  templateUrl: './update-user.component.html',
  styleUrls: ['./update-user.component.scss'],
})
export class UpdateUserComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  userId = 0;
  form: FormGroup;
  roles: RoleDto[] = [];
  loading = false;
  saving = false;
  feedbackMessage = '';
  feedbackSuccess = true;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private commonService: CommonService,
    private roleService: RoleService
  ) {
    this.form = this.fb.group({
      nickName: ['', Validators.required],
      age: [18, [Validators.required, Validators.min(18)]],
      contactNo: [''],
      streetName: [''],
      postalCode: [''],
      city: [''],
      province: [''],
      country: ['South Africa'],
      aboutMe: [''],
      canTravel: [false],
      isAvailable: [true],
      roleId: [null],
    });
  }

  ngOnInit(): void {
    this.roleService
      .getAllRoles()
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        this.roles = res?.response || [];
      });

    this.route.paramMap.pipe(takeUntil(this.destroy$)).subscribe((params) => {
      const id = Number(params.get('id'));
      if (id > 0) {
        this.userId = id;
        this.loadUser();
      }
    });
  }

  loadUser(): void {
    this.loading = true;
    this.commonService
      .getUserDetails(this.userId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res: any) => {
          this.loading = false;
          const u = res?.response || res;
          if (u) {
            this.form.patchValue({
              nickName: u.nickName || u.nickname || '',
              age: u.age || 18,
              contactNo: u.phoneNumber || u.contactNo || '',
              streetName: u.streetName || '',
              postalCode: u.postalCode || '',
              city: u.city || '',
              province: u.province || '',
              country: u.country || 'South Africa',
              aboutMe: u.aboutMe || '',
              canTravel: !!u.canTravel,
              isAvailable: u.isAvailable !== false,
            });
          }
        },
        error: () => {
          this.loading = false;
          this.feedbackSuccess = false;
          this.feedbackMessage = 'Failed to load user details.';
        },
      });

    this.roleService
      .getUserRole(this.userId)
      .pipe(takeUntil(this.destroy$))
      .subscribe((res: any) => {
        const r = res?.response || res;
        if (r?.roleId) {
          this.form.patchValue({ roleId: r.roleId });
        }
      });
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving = true;
    this.feedbackMessage = '';
    const v = this.form.value;

    const payload = {
      userId: this.userId,
      password: '',
      image: [],
      imageName: '',
      gender: '',
      nickName: v.nickName,
      age: Number(v.age),
      contactNo: v.contactNo || '',
      contactId: 0,
      streetName: v.streetName || '',
      postalCode: v.postalCode || '',
      city: v.city || '',
      province: v.province || '',
      country: v.country || 'South Africa',
      aboutMe: v.aboutMe || '',
      canTravel: !!v.canTravel,
      isAvailable: !!v.isAvailable,
      roleId: v.roleId ? Number(v.roleId) : null,
    };

    this.commonService
      .updateUserByAdmin(payload)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res: any) => {
          this.saving = false;
          this.feedbackSuccess = !!res?.status;
          this.feedbackMessage = res?.message || 'User details updated.';
        },
        error: (err) => {
          this.saving = false;
          this.feedbackSuccess = false;
          this.feedbackMessage =
            err?.error?.message || 'Failed to update user details.';
        },
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
