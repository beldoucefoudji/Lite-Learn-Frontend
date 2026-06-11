import { Component, inject } from '@angular/core'; 
import { Router, RouterModule } from '@angular/router'; 
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth';
import { LanguageService } from '../../services/language.service';
import { Footer } from '../../components/footer/footer';

@Component({
  selector: 'app-signup',
  standalone: true, 
  imports: [RouterModule, FormsModule, CommonModule, Footer],
  templateUrl: './signup.html',
  styleUrls: ['../login/login.css', './signup.css'],
})
export class Signup {
  private authService = inject(AuthService);
  private router = inject(Router); 
  public langService = inject(LanguageService);

  t(key: string): string {
    return this.langService.translate(key);
  }

  signupData = {
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  };

  errorMessage: string = '';
  isSubmitting: boolean = false;
  showPassword = false;
  showConfirmPassword = false;
  isLoggedIn = false;

  onSignup() {
    this.errorMessage = '';
    this.isSubmitting = true;

    // Form validation
    if (!this.signupData.username.trim() || !this.signupData.email.trim()) {
      this.errorMessage = 'Please fill in all required fields.';
      this.isSubmitting = false;
      return;
    }

    if (this.signupData.password !== this.signupData.confirmPassword) {
      this.errorMessage = 'Passwords do not match.';
      this.isSubmitting = false;
      return;
    }

    if (this.signupData.password.length < 8) {
      this.errorMessage = 'Password must be at least 8 characters long.';
      this.isSubmitting = false;
      return;
    }

    // Prepare payload for signup
    const payload = {
      username: this.signupData.username,
      email: this.signupData.email,
      password: this.signupData.password
    };

    // Use AuthService for signup
    this.authService.signup(payload).subscribe({
      next: (response) => {
        this.isSubmitting = false;
        if (response.token) {
          this.router.navigate(['/my-courses']);
        } else {
          alert('Account created successfully! Please log in.');
          this.router.navigate(['/login']);
        }
      },
      error: (error) => {
        this.isSubmitting = false;
        if (error.status === 400 && error.error) {
          if (error.error.username) {
            this.errorMessage = 'Username: ' + error.error.username[0];
          } else if (error.error.email) {
            this.errorMessage = 'Email: ' + error.error.email[0];
          } else if (error.error.password) {
            this.errorMessage = 'Password: ' + error.error.password[0];
          } else {
            this.errorMessage = error.error.detail || 'Registration failed. Please try again.';
          }
        } else if (error.status === 0) {
          this.errorMessage = 'Cannot connect to server. Please check your connection.';
        } else {
          this.errorMessage = 'Registration failed. Please try again.';
        }
      }
    });
  }

  // Navigate to login
  goToLogin() {
    this.router.navigate(['/login']);
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/']);
  }

}
