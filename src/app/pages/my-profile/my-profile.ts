import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { Navbar } from '../../components/navbar/navbar';
import { AuthService } from '../../services/auth';
import { Footer } from '../../components/footer/footer';
import {
  CourseService,
  Enrollment,
  UserProfile,
} from '../../services/course';

type ProfileTab = 'account' | 'learning' | 'achievements' | 'preferences';
type EditableProfileField = 'username' | 'first_name' | 'last_name' | 'email' | 'bio';

@Component({
  selector: 'app-my-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, Navbar, Footer],
  templateUrl: './my-profile.html',
  styleUrls: ['./my-profile.css'],
})
export class MyProfile implements OnInit {
  activeTab: ProfileTab = 'account';
  profile: UserProfile | null = null;
  enrollments: Enrollment[] = [];
  isLoading = true;
  isSaving = false;
  isUploadingAvatar = false;
  avatarPreviewUrl = '';
  message = '';
  errorMessage = '';
  currentPassword = '';
  newPassword = '';
  showCurrentPassword = false;
  editingField: EditableProfileField | null = null;
  private originalProfile: UserProfile | null = null;
  readonly currentUrl = window.location.href;

  constructor(
    private courseService: CourseService,
    private route: ActivatedRoute,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    const requestedTab = this.route.snapshot.queryParamMap.get('tab');
    const validTabs: ProfileTab[] = ['account', 'learning', 'achievements', 'preferences'];

    if (requestedTab && validTabs.includes(requestedTab as ProfileTab)) {
      this.activeTab = requestedTab as ProfileTab;
    }

    this.loadProfile();
    this.courseService.getUserEnrollments().subscribe({
      next: enrollments => this.enrollments = enrollments,
      error: () => this.enrollments = [],
    });
  }

  setTab(tab: ProfileTab): void {
    this.activeTab = tab;
    this.message = '';
    this.errorMessage = '';
  }

  get fullName(): string {
    const name = `${this.profile?.first_name || ''} ${this.profile?.last_name || ''}`.trim();
    return name || this.profile?.username || 'Learner';
  }

  get initials(): string {
    return this.fullName.split(' ').slice(0, 2).map(part => part[0]).join('').toUpperCase();
  }

  get completedEnrollments(): Enrollment[] {
    return this.enrollments.filter(item => item.progress_percentage >= 100);
  }

  editField(field: EditableProfileField): void {
    this.editingField = field;
    this.message = '';
    this.errorMessage = '';
  }

  cancelFieldEdit(): void {
    if (this.profile && this.originalProfile && this.editingField) {
      if (this.editingField === 'bio') {
        this.profile.profile!.bio = this.originalProfile.profile?.bio || '';
      } else {
        this.profile[this.editingField] = this.originalProfile[this.editingField];
      }
    }
    this.editingField = null;
  }

  toggleCurrentPasswordVisibility(): void {
    this.showCurrentPassword = !this.showCurrentPassword;
  }

  selectProfilePicture(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';

    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) {
      this.errorMessage = 'Choose a JPG, PNG, WEBP, or GIF image.';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      this.errorMessage = 'Profile pictures must be 5 MB or smaller.';
      return;
    }

    this.releaseAvatarPreview();
    this.avatarPreviewUrl = URL.createObjectURL(file);
    this.isUploadingAvatar = true;
    this.message = '';
    this.errorMessage = '';

    this.courseService.uploadProfilePicture(file).subscribe({
      next: response => {
        if (this.profile?.profile) {
          this.profile.profile.avatar_url = response.avatar_url;
        }
        this.releaseAvatarPreview();
        this.isUploadingAvatar = false;
        this.message = 'Profile picture updated.';
      },
      error: error => {
        this.releaseAvatarPreview();
        this.isUploadingAvatar = false;
        this.errorMessage =
          error.error?.avatar?.[0] || 'Unable to upload the profile picture.';
      },
    });
  }

  removeProfilePicture(): void {
    if (!this.profile?.profile?.avatar_url || this.isUploadingAvatar) return;
    this.isUploadingAvatar = true;
    this.message = '';
    this.errorMessage = '';

    this.courseService.removeProfilePicture().subscribe({
      next: () => {
        if (this.profile?.profile) {
          this.profile.profile.avatar_url = '';
        }
        this.isUploadingAvatar = false;
        this.message = 'Profile picture removed.';
      },
      error: () => {
        this.isUploadingAvatar = false;
        this.errorMessage = 'Unable to remove the profile picture.';
      },
    });
  }

  saveProfile(): void {
    if (!this.profile) return;
    this.isSaving = true;
    this.message = '';
    this.errorMessage = '';
    this.courseService.updateUserProfile({
      username: this.profile.username,
      email: this.profile.email,
      first_name: this.profile.first_name,
      last_name: this.profile.last_name,
      profile: this.profile.profile,
    }).subscribe({
      next: updated => {
        this.profile = { ...this.profile!, ...updated };
        this.originalProfile = structuredClone(this.profile);
        this.editingField = null;
        this.isSaving = false;
        this.message = 'Profile saved successfully.';
        this.authService.refreshCurrentUser().subscribe({ error: () => undefined });
      },
      error: error => {
        this.isSaving = false;
        this.errorMessage = error.error?.detail || 'Unable to save profile.';
      },
    });
  }

  changePassword(): void {
    this.message = '';
    this.errorMessage = '';
    this.courseService.changePassword({
      current_password: this.currentPassword,
      new_password: this.newPassword,
    }).subscribe({
      next: response => {
        localStorage.setItem('auth_token', response.token);
        this.currentPassword = '';
        this.newPassword = '';
        this.message = 'Password updated successfully.';
      },
      error: error => {
        const messages = error.error?.current_password || error.error?.new_password;
        this.errorMessage = messages?.[0] || 'Unable to update password.';
      },
    });
  }

  downloadCertificate(enrollment: Enrollment): void {
    const certificateText = [
      'Lite-Learn Certificate of Completion',
      `This certifies that ${this.fullName}`,
      `completed ${enrollment.course.title}.`,
      `Issued ${new Date().toLocaleDateString()}`,
    ];
    const blob = new Blob(
      [this.createSimplePdf(certificateText)],
      { type: 'application/pdf' }
    );
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${enrollment.course.slug}-certificate.pdf`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  private loadProfile(): void {
    this.courseService.getUserProfile().subscribe({
      next: profile => {
        this.profile = profile;
        this.originalProfile = structuredClone(profile);
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        this.errorMessage = 'Unable to load your profile.';
      },
    });
  }

  private releaseAvatarPreview(): void {
    if (this.avatarPreviewUrl) {
      URL.revokeObjectURL(this.avatarPreviewUrl);
      this.avatarPreviewUrl = '';
    }
  }

  private createSimplePdf(lines: string[]): string {
    const escapePdf = (value: string) =>
      value.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
    const textCommands = lines.map((line, index) =>
      `BT /F1 ${index === 0 ? 24 : 15} Tf 72 ${720 - index * 48} Td (${escapePdf(line)}) Tj ET`
    ).join('\n');
    const objects = [
      '<< /Type /Catalog /Pages 2 0 R >>',
      '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>',
      `<< /Length ${textCommands.length} >>\nstream\n${textCommands}\nendstream`,
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    ];
    let pdf = '%PDF-1.4\n';
    const offsets = [0];
    objects.forEach((object, index) => {
      offsets.push(pdf.length);
      pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
    });
    const xrefOffset = pdf.length;
    pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
    offsets.slice(1).forEach(offset => {
      pdf += `${offset.toString().padStart(10, '0')} 00000 n \n`;
    });
    pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
    return pdf;
  }
}
