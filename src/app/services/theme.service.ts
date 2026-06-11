import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export type AppTheme = 'dark' | 'light';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  private readonly storageKey = 'lite_learn_theme';
  private currentTheme: AppTheme = 'dark';
  private isBrowser: boolean;

  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    
    this.isBrowser = isPlatformBrowser(platformId);
    
    if (this.isBrowser) {
      this.applyStoredTheme();
    }
  }

  get theme(): AppTheme {
    return this.currentTheme;
  }

  applyStoredTheme(): void {
    if (!this.isBrowser) return;
    const storedTheme = localStorage.getItem(this.storageKey);
    this.setTheme(storedTheme === 'light' ? 'light' : 'dark', false);
  }

  toggleTheme(): void {
    this.setTheme(this.currentTheme === 'dark' ? 'light' : 'dark');
  }

  setTheme(theme: AppTheme, persist = true): void {
    this.currentTheme = theme;
    
    
    if (this.isBrowser) {
      document.documentElement.dataset['theme'] = theme;
      document.documentElement.style.colorScheme = theme;
      if (persist) {
        localStorage.setItem(this.storageKey, theme);
      }
    }
  }
}