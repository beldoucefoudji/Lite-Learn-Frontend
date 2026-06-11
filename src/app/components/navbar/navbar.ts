import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth';
import { LanguageService, Language } from '../../services/language.service';
import { ThemeService } from '../../services/theme.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterModule, CommonModule],
  templateUrl: './navbar.html',
  styleUrls: ['./navbar.css']
})
export class Navbar implements OnInit {
  isLoggedIn = false;
  isAdmin = false;
  isMenuOpen = false;

  constructor(
    private authService: AuthService, 
    private router: Router,
    public langService: LanguageService,
    public themeService: ThemeService
  ) {}

  ngOnInit(): void {
    this.isLoggedIn = this.authService.isLoggedIn();
    this.authService.isLoggedIn$.subscribe((value) => {
      this.isLoggedIn = value;
    });
    this.authService.currentUser$.subscribe(user => {
      this.isAdmin = !!user?.is_staff;
    });
    if (this.isLoggedIn && !this.authService.getCurrentUser()) {
      this.authService.refreshCurrentUser().subscribe({
        error: () => {
          this.isAdmin = false;
        },
      });
    }
  }

  changeLang(lang: Language) {
    this.langService.setLanguage(lang);
  }

  t(key: string): string {
    return this.langService.translate(key);
  }

  logout(): void {
    this.isMenuOpen = false;
    this.authService.logout();
    this.router.navigate(['/']);
  }

  toggleMenu(): void {
    this.isMenuOpen = !this.isMenuOpen;
  }

  closeMenu(): void {
    this.isMenuOpen = false;
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }
}
