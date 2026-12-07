import { Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { UserRole } from '../../core/models/user.model';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';

function matchPasswords(group: AbstractControl): ValidationErrors | null {
  const pw = group.get('password')?.value;
  const confirm = group.get('confirmPassword')?.value;
  return pw && confirm && pw !== confirm ? { passwordMismatch: true } : null;
}

@Component({
  selector: 'app-auth',
  imports: [ReactiveFormsModule],
  templateUrl: './auth.html',
  styleUrl: './auth.scss',
})
export class Auth {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  protected readonly loginError = signal('');
  protected readonly registerError = signal('');
  protected readonly loginLoading = signal(false);
  protected readonly registerLoading = signal(false);
  protected readonly showLoginPassword = signal(false);
  protected readonly showRegPassword = signal(false);
  protected readonly showRegConfirmPassword = signal(false);

  protected readonly loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  protected readonly registerForm = this.fb.group(
    {
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]],
      role: ['tenant' as UserRole, [Validators.required]],
    },
    { validators: matchPasswords },
  );

  protected fillDemo(role: UserRole): void {
    this.loginForm.patchValue({
      email: role === 'landlord' ? 'landlord@renthub.demo' : 'tenant@renthub.demo',
      password: 'Password@123',
    });
    this.loginError.set('');
  }

  protected onLogin(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
    this.loginLoading.set(true);
    this.loginError.set('');
    const { email, password } = this.loginForm.getRawValue();
    const res = this.auth.login(email, password);
    this.loginLoading.set(false);

    if (!res.ok) {
      this.loginError.set(res.error ?? 'Login failed.');
      return;
    }
    this.toast.show('Welcome back to RentHub!');
    void this.router.navigate(['/']);
  }

  protected onRegister(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }
    this.registerLoading.set(true);
    this.registerError.set('');
    const { name, email, password, role } = this.registerForm.getRawValue();
    const res = this.auth.register({ name, email, password, role });
    this.registerLoading.set(false);

    if (!res.ok) {
      this.registerError.set(res.error ?? 'Registration failed.');
      return;
    }
    this.toast.show('Account created and signed in!');
    void this.router.navigate(['/']);
  }
}
