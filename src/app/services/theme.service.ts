import { Injectable } from '@angular/core';

export type AppTheme = 'dark' | 'light';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  private readonly storageKey = 'lite_learn_theme';
  private currentTheme: AppTheme = 'dark';

  constructor() {
    this.applyStoredTheme();
  }

  get theme(): AppTheme {
    return this.currentTheme;
  }

  applyStoredTheme(): void {
    const storedTheme = localStorage.getItem(this.storageKey);
    this.setTheme(storedTheme === 'light' ? 'light' : 'dark', false);
  }

  toggleTheme(): void {
    this.setTheme(this.currentTheme === 'dark' ? 'light' : 'dark');
  }

  setTheme(theme: AppTheme, persist = true): void {
    this.currentTheme = theme;
    document.documentElement.dataset['theme'] = theme;
    document.documentElement.style.colorScheme = theme;
    if (persist) {
      localStorage.setItem(this.storageKey, theme);
    }
  }
}
