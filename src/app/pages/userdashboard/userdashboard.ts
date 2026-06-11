import { Component, OnInit } from '@angular/core';
import { RouterModule, Router } from '@angular/router';
import { Navbar } from '../../components/navbar/navbar';
import { CommonModule } from '@angular/common';
import { CourseService, Enrollment, UserProfile } from '../../services/course';
import { AuthService } from '../../services/auth';
import { LanguageService } from '../../services/language.service';
import { Footer } from '../../components/footer/footer';

@Component({
  selector: 'app-userdashboard',
  standalone: true,
  imports: [Navbar, CommonModule, RouterModule, Footer],
  templateUrl: './userdashboard.html',
  styleUrls: ['./userdashboard.css']
})
export class UserDashboard implements OnInit {
  userProfile: UserProfile | null = null;
  activeEnrollments: Enrollment[] = [];
  continueLearningEnrollment: Enrollment | null = null;

  get displayName(): string {
    return this.userProfile?.first_name ||
      this.userProfile?.username ||
      'Learner';
  }

  get userInitials(): string {
    const fullName = `${this.userProfile?.first_name || ''} ${this.userProfile?.last_name || ''}`.trim();
    const source = fullName || this.userProfile?.username || 'L';
    return source.split(' ').slice(0, 2).map(part => part[0]).join('').toUpperCase();
  }

  get inProgressEnrollments(): Enrollment[] {
    return this.activeEnrollments.filter(item => item.progress_percentage < 100);
  }

  get completedEnrollments(): Enrollment[] {
    return this.activeEnrollments.filter(item => item.progress_percentage >= 100);
  }

  get badgeCount(): number {
    const lessonsBadge = Math.floor((this.userProfile?.completed_lessons || 0) / 2);
    return Math.max(1, lessonsBadge + this.completedEnrollments.length);
  }

  constructor(
    private courseService: CourseService,
    private authService: AuthService,
    private router: Router,
    public langService: LanguageService
  ) {}

  t(key: string): string {
    return this.langService.translate(key);
  }

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    this.courseService.getUserProfile().subscribe({
      next: (profile: UserProfile) => {
        this.userProfile = profile;
      },
      error: (err) => {
        console.warn('Unable to fetch user profile:', err);
        if (err.status === 401 || err.status === 403) {
          this.authService.logout();
          this.router.navigate(['/login']);
        }
      }
    });

    this.courseService.getUserEnrollments().subscribe({
      next: (enrollments: Enrollment[]) => {
        this.activeEnrollments = enrollments;

        if (enrollments.length > 0) {
          this.continueLearningEnrollment = enrollments[0];
        }
      },
      error: (err) => {
        console.warn('Unable to fetch enrollments:', err);
        if (err.status === 401 || err.status === 403) {
          this.authService.logout();
          this.router.navigate(['/login']);
        }
      }
    });
  }

  courseLevel(index: number): string {
    return ['Intermediate', 'Advanced', 'Beginner'][index % 3];
  }

  resumeCourse(enrollment: Enrollment): void {
    const firstLesson = enrollment.course.lessons?.[0];
    if (firstLesson) {
      this.router.navigate([
        '/courses',
        enrollment.course.slug,
        'lessons',
        firstLesson.slug,
      ]);
      return;
    }
    this.router.navigate(['/courses', enrollment.course.slug]);
  }
}
