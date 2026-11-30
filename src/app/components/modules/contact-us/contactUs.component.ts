import { Component, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { EngagementService } from 'src/app/shared/services';

@Component({
  selector: 'oln-contact-us',
  templateUrl: './contactUs.component.html',
  styleUrls: ['./contactUs.component.scss'],
})
export class ContactUsComponent implements OnDestroy {
  private destroy$ = new Subject<void>();
  ticketForm: FormGroup;
  submitting = false;
  feedbackMessage = '';
  feedbackSuccess = true;

  constructor(
    private fb: FormBuilder,
    private engagementService: EngagementService
  ) {
    this.ticketForm = this.fb.group({
      senderName: ['', [Validators.required, Validators.maxLength(100)]],
      contactInfo: ['', [Validators.required, Validators.maxLength(120)]],
      subject: ['', [Validators.required, Validators.maxLength(150)]],
      message: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(1500)]],
    });
  }

  sendRequest() {
    const phoneNumber = '+27730352711';
    const message =
      'Thank you for contacting VelvetTouch.co.za! Please let us know how we can help you.';
    const url = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(
      message
    )}`;
    window.open(url, '_blank');
  }

  submitTicket(): void {
    if (this.ticketForm.invalid) {
      this.ticketForm.markAllAsTouched();
      return;
    }

    this.submitting = true;
    this.feedbackMessage = '';

    this.engagementService
      .createSupportTicket(this.ticketForm.value)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.submitting = false;
          this.feedbackSuccess = !!res?.success;
          this.feedbackMessage =
            res?.message ||
            'Your support ticket has been submitted. Our SA support team will get back to you shortly.';
          if (res?.success) {
            this.ticketForm.reset();
          }
        },
        error: (err) => {
          this.submitting = false;
          this.feedbackSuccess = false;
          this.feedbackMessage =
            err?.error?.message ||
            'Could not submit your ticket right now. Please try WhatsApp or email.';
        },
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
