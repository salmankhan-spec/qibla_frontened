import { Component, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NgIf } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

import { AuthService } from '../../core/services/auth.service';
import { CustomButtonComponent } from '../../shared/components/custom-button/custom-button.component';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [ReactiveFormsModule, NgIf, TranslateModule, CustomButtonComponent],
  templateUrl: './admin-login.component.html',
  styleUrl: './admin-login.component.scss',
})
export class AdminLoginComponent implements OnInit {
  loading = false;
  error = '';

  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {}

  ngOnInit(): void {
    this.auth.loadMe().subscribe((me) => {
      if (me?.role === 'super_admin' || me?.role === 'local_admin') void this.router.navigateByUrl('/admin');
    });
  }

  login() {
    this.error = '';
    if (this.form.invalid) return;
    const { email, password } = this.form.value;
    this.loading = true;
    this.auth.login(email!, password!).subscribe({
      next: (ok) => {
        if (!ok) this.error = 'Invalid credentials';
        else {
          this.auth.loadMe().subscribe((me) => {
            if (me?.role === 'super_admin' || me?.role === 'local_admin') void this.router.navigateByUrl('/admin');
            else this.error = 'This account is not an admin.';
          });
        }
      },
      complete: () => (this.loading = false),
      error: () => {
        this.error = 'Login failed';
        this.loading = false;
      },
    });
  }
}

