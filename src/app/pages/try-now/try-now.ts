import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Navbar } from '../../components/navbar/navbar';
import { RouterModule } from '@angular/router';
import { LanguageService } from '../../services/language.service';
import { Footer } from '../../components/footer/footer';

@Component({
  selector: 'app-try-now',
  standalone: true,
  imports: [CommonModule, FormsModule, Navbar, RouterModule, Footer],
  templateUrl: './try-now.html',
  styleUrls: ['./try-now.css']
})
export class TryNow {
  htmlContent = `<div class="playground-card">
  <h1>Hello, Lite-Learn!</h1>
  <p>Start typing and click 'Run' to see the update.</p>
</div>`;

  cssContent = `body { font-family: Inter, system-ui, sans-serif; background: #f8fafc; color: #0f172a; }
.playground-card { padding: 40px; border-radius: 24px; background: white; box-shadow: 0 20px 40px rgba(15, 23, 42, 0.08); width: min(100%, 680px); margin: 60px auto; text-align: center; }
.playground-card h1 { color: #7c3aed; font-size: 2.5rem; margin-bottom: 1rem; }
.playground-card p { color: #64748b; font-size: 1.1rem; }`;

  jsContent = `const message = document.querySelector('.playground-card h1');
if (message) {
  message.textContent = 'Code Executed Successfully!';
  console.log('Hello from the sandbox!');
}`;

  liveSandboxHtml: string = '';

  constructor(public langService: LanguageService) {
    this.runCode();
  }

  t(key: string): string {
    return this.langService.translate(key);
  }

  runCode() {
    this.liveSandboxHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>${this.cssContent}</style>
        </head>
        <body>
          ${this.htmlContent}
          <script>
            try {
              ${this.jsContent}
            } catch (err) {
              console.error('JS Error:', err);
            }
          <\/script>
        </body>
      </html>
    `;
  }
}
