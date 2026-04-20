import { Component } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NgIf } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

import { AuthService } from '../../core/services/auth.service';
import { CustomButtonComponent } from '../../shared/components/custom-button/custom-button.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, NgIf, TranslateModule, CustomButtonComponent],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  otpMsg = '';
  otpError = '';
  otpDevCode: string | null = null;

  otpForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    code: ['', [Validators.required, Validators.minLength(4)]],
  });

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {}

  requestOtp() {
    this.otpMsg = '';
    this.otpError = '';
    this.otpDevCode = null;
    const email = this.otpForm.value.email;
    if (!email) return;
    this.auth.requestEmailOtp(email).subscribe({
      next: (r) => {
        this.otpMsg = 'OTP sent to email (dev mode shows code below).';
        this.otpDevCode = (r as any).dev_code || null;
      },
      error: () => (this.otpError = 'Failed to request OTP'),
    });
  }

  verifyOtp() {
    this.otpMsg = '';
    this.otpError = '';
    const v = this.otpForm.value;
    if (!v.email || !v.code) return;
    this.auth.verifyEmailOtp(v.email, v.code).subscribe({
      next: (ok) => {
        if (!ok) {
          this.otpError = 'Invalid OTP';
          return;
        }
        this.auth.loadMe().subscribe((me) => {
          if (me?.role === 'imam') void this.router.navigateByUrl('/staff');
          else void this.router.navigateByUrl('/');
        });
      },
      error: () => (this.otpError = 'OTP verification failed'),
    });
  }
}
