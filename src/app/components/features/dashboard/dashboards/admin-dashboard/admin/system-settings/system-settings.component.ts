import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import {
  RoleFeaturesService,
  SystemSettingItem,
} from 'src/app/shared/services';

@Component({
  selector: 'oln-system-settings',
  templateUrl: './system-settings.component.html',
  styleUrls: ['./system-settings.component.scss'],
})
export class SystemSettingsComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  settings: SystemSettingItem[] = [];
  loading = false;
  savingKey = '';
  feedbackMessage = '';
  feedbackSuccess = true;

  // Add new key form
  newKey = '';
  newValue = '';
  newDescription = '';
  newIsPublic = false;

  constructor(private roleFeaturesService: RoleFeaturesService) {}

  ngOnInit(): void {
    this.loadSettings();
  }

  loadSettings(): void {
    this.loading = true;
    this.roleFeaturesService
      .getAllSystemSettings()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.loading = false;
          this.settings = res?.response || [];
        },
        error: (err) => {
          this.loading = false;
          this.feedbackSuccess = false;
          this.feedbackMessage =
            err?.error?.message || 'Unable to load system settings.';
        },
      });
  }

  saveSetting(item: SystemSettingItem): void {
    this.savingKey = item.settingKey;
    this.feedbackMessage = '';
    this.roleFeaturesService
      .upsertSystemSetting({
        settingKey: item.settingKey,
        settingValue: item.settingValue,
        description: item.description,
        isPublic: item.isPublic,
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.savingKey = '';
          this.feedbackSuccess = !!res?.success;
          this.feedbackMessage = res?.message || 'Setting saved.';
          if (res?.success && res.response) {
            item.updatedAt = res.response.updatedAt;
          }
        },
        error: (err) => {
          this.savingKey = '';
          this.feedbackSuccess = false;
          this.feedbackMessage = err?.error?.message || 'Could not save setting.';
        },
      });
  }

  addSetting(): void {
    if (!this.newKey.trim() || !this.newValue.trim()) return;
    this.savingKey = '__NEW__';
    this.roleFeaturesService
      .upsertSystemSetting({
        settingKey: this.newKey.trim().toUpperCase(),
        settingValue: this.newValue.trim(),
        description: this.newDescription.trim() || undefined,
        isPublic: this.newIsPublic,
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.savingKey = '';
          this.feedbackSuccess = !!res?.success;
          this.feedbackMessage = res?.message || 'Setting added.';
          if (res?.success) {
            this.newKey = '';
            this.newValue = '';
            this.newDescription = '';
            this.newIsPublic = false;
            this.loadSettings();
          }
        },
        error: (err) => {
          this.savingKey = '';
          this.feedbackSuccess = false;
          this.feedbackMessage = err?.error?.message || 'Failed to add setting.';
        },
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
