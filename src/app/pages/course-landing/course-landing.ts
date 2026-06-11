import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { CourseService, Course, Lesson, Enrollment } from '../../services/course';
import { Navbar } from '../../components/navbar/navbar';
import { LanguageService } from '../../services/language.service';
import { Footer } from '../../components/footer/footer';

@Component({
  selector: 'app-course-landing',
  templateUrl: './course-landing.html',
  styleUrls: ['./course-landing.css'],
  standalone: true,
  imports: [CommonModule, Navbar, Footer]
})
export class CourseLanding implements OnInit {
  course: Course | null = null;
  isLoading = true;
  isLoggedIn = false;
  userEnrollment: Enrollment | null = null;
  errorMessage: string | null = null;
  successMessage: string | null = null;

  constructor(
    private courseService: CourseService,
    private route: ActivatedRoute,
    private router: Router,
    public langService: LanguageService
  ) {}

  t(key: string): string {
    return this.langService.translate(key);
  }

  ngOnInit() {
    // Check if user is logged in by checking for auth token
    this.isLoggedIn = !!localStorage.getItem('auth_token');

    // Get the course slug from the URL parameter
    this.route.paramMap.subscribe(params => {
      const slug = params.get('slug');
      if (slug) {
        this.loadCourse(slug);
      }
    });

    // Load user enrollments if logged in
    if (this.isLoggedIn) {
      this.loadUserEnrollments();
    }
  }

  loadCourse(slug: string) {
    this.courseService.getCourseBySlug(slug).subscribe({
      next: (data) => {
        this.course = data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Failed to load course:', err);
        this.errorMessage = 'Course not found.';
        this.isLoading = false;
      }
    });
  }

  loadUserEnrollments() {
    this.courseService.getUserEnrollments().subscribe({
      next: (enrollments) => {
        // Check if user is enrolled in this course
        this.userEnrollment = enrollments.find(e => e.course.id === this.course?.id) || null;
      },
      error: (err) => console.error('Failed to load enrollments:', err)
    });
  }

  // Get the first lesson (index 0) for free preview
  getFirstLesson(): Lesson | undefined {
    return this.course?.lessons?.[0];
  }

  // Get locked lessons (index 1+)
  getLockedLessons(): Lesson[] {
    return this.course?.lessons?.slice(1) || [];
  }

  // Handle clicking a locked lesson
  onLockedLessonClick() {
    alert('Content Locked: You must be signed in to view this lesson and run code templates');
    this.router.navigate(['/login']);
  }

  // Handle clicking the free preview button
  onPreviewClick() {
    const firstLesson = this.getFirstLesson();
    if (firstLesson && this.course) {
      this.router.navigate([`/courses/${this.course.slug}/lessons/${firstLesson.slug}`]);
    }
  }

  // Handle "Enroll Now" button
  onEnrollClick() {
    if (!this.isLoggedIn) {
      alert('Please sign in to enroll in this course.');
      this.router.navigate(['/login']);
      return;
    }

    if (this.course) {
      this.courseService.enrollInCourse(this.course.id).subscribe({
        next: (enrollment) => {
          this.userEnrollment = enrollment;
          this.successMessage = 'Successfully enrolled! Ready to start learning?';
          // Auto-dismiss the success message after 5 seconds
          setTimeout(() => {
            this.successMessage = null;
          }, 5000);
        },
        error: (err) => {
          console.error('Enrollment failed:', err);
          this.errorMessage = 'Failed to enroll. Please try again.';
          setTimeout(() => {
            this.errorMessage = null;
          }, 5000);
        }
      });
    }
  }

  // Handle "Go to Learning Workspace" button
  onGoToLearningClick() {
    if (this.userEnrollment && this.course) {
      const firstLesson = this.getFirstLesson();
      if (firstLesson) {
        this.router.navigate([`/courses/${this.course.slug}/lessons/${firstLesson.slug}`]);
      }
    }
  }

  // Navigate to login page
  onLoginClick() {
    this.router.navigate(['/login']);
  }

  // Navigate to signup page
  onSignupClick() {
    this.router.navigate(['/signup']);
  }
}
