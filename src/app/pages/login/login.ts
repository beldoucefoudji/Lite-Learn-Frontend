import { Component, inject } from '@angular/core';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth';
import { LanguageService } from '../../services/language.service';
import { Footer } from '../../components/footer/footer';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [RouterModule, FormsModule, CommonModule, Footer],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
}) 
export class Login {
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  public langService = inject(LanguageService);

  t(key: string): string {
    return this.langService.translate(key);
  }

  // Object to store form inputs bound to login.html
  loginData = {
    username: '',
    password: ''
  };

  // State flags for user feedback
  errorMessage: string = '';
  isSubmitting: boolean = false;
  showPassword = false;

  onLogin() {
    this.isSubmitting = true;
    this.errorMessage = '';

    // Validate form
    if (!this.loginData.username || !this.loginData.password) {
      this.errorMessage = 'Please enter both username and password.';
      this.isSubmitting = false;
      return;
    }

    // Use AuthService for login
    this.authService.login(this.loginData).subscribe({
      next: (response) => {
        this.isSubmitting = false;
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
        this.router.navigateByUrl(returnUrl || '/my-courses');
      },
      error: (error) => {
        this.isSubmitting = false;
        if (error.status === 401) {
          this.errorMessage = 'Invalid username or password.';
        } else if (error.status === 0) {
          this.errorMessage = 'Cannot connect to server. Please check your connection.';
        } else {
          this.errorMessage = error.error?.detail || 'Login failed. Please try again.';
        }
      }
    });
  }

  // Navigate to signup
  goToSignup() {
    this.router.navigate(['/signup']);
  }

  isLoggedIn = false;

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/']);
  }

}
