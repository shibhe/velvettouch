import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AgeGateGuard, isSafeInternalUrl } from 'src/app/shared/guard';

@Component({
  selector: 'oln-terms-and-conditions',
  templateUrl: './terms-and-conditions.component.html',
  styleUrls: ['./terms-and-conditions.component.scss'],
})
export class TermsAndConditionsComponent {
  constructor(private router: Router, private route: ActivatedRoute) {}

  enterSite(): void {
    AgeGateGuard.confirmAge();
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    if (isSafeInternalUrl(returnUrl) && returnUrl!.startsWith('/oln')) {
      this.router.navigateByUrl(returnUrl!);
    } else {
      this.router.navigate(['/oln/home']);
    }
  }

  leaveSite(): void {
    window.location.href = 'https://www.google.co.za';
  }
}
