import { Component, ChangeDetectorRef, NgZone } from '@angular/core'; // 1. Added imports
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService, LoginRequest } from '../services/auth.service';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  templateUrl: './login.html',
  styleUrls: ['./login.css'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    RouterLink
  ]
})
export class LoginComponent {
  loginForm: FormGroup;
  loading = false;
  errorMessage = '';
  hidePassword = true;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef, // 2. Inject ChangeDetectorRef
    private ngZone: NgZone          // 3. Inject NgZone
  ) {
    this.loginForm = this.fb.group({
      emailOrMobile: ['', [Validators.required]],
      password: ['', [Validators.required]]
    });
  }

  onSubmit(): void {
    if (this.loginForm.invalid || this.loading) {
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.cdr.detectChanges(); // Refresh to show spinner

    const request: LoginRequest = {
      emailOrMobile: this.loginForm.value.emailOrMobile,
      password: this.loginForm.value.password
    };

    this.authService.login(request).subscribe({
      next: (response) => {
        this.ngZone.run(() => {
          this.loading = false;
          const returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/booking';
          this.router.navigateByUrl(returnUrl);
        });
      },
      error: (error) => {
        // 4. Use ngZone and cdr to force UI update immediately
        this.ngZone.run(() => {
          this.loading = false;
          console.error('Login error:', error);
          
          // Map the error message
          if (error.status === 401) {
            this.errorMessage = 'Invalid email/mobile or password.';
          } else {
            this.errorMessage = error.error?.message || 'Login failed. Please try again.';
          }

          this.cdr.markForCheck();
          this.cdr.detectChanges(); // FORCE UI REFRESH NOW
        });
      }
    });
  }
}