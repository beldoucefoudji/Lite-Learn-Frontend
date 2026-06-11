import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Navbar } from '../../components/navbar/navbar';
import {
  Course,
  CourseService,
  Enrollment,
  Lesson,
} from '../../services/course';
import { LanguageService } from '../../services/language.service';
import { Footer } from '../../components/footer/footer';

@Component({
  selector: 'app-lesson-viewer',
  standalone: true,
  imports: [CommonModule, Navbar, RouterModule, Footer],
  templateUrl: './lesson-viewer.html',
  styleUrls: ['./lesson-viewer.css'],
})
export class LessonViewer implements OnInit {
  courseSlug = '';
  lessonSlug = '';
  currentCourse: Course | null = null;
  currentLesson: (Lesson & { safeVideoUrl?: SafeResourceUrl }) | null = null;
  enrollment: Enrollment | null = null;
  completedLessonIds = new Set<number>();
  isCompleting = false;
  isSidebarOpen = false;
  progressMessage = '';
  progressError = '';
  directVideoUrl = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private courseService: CourseService,
    private sanitizer: DomSanitizer,
    public langService: LanguageService
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      this.isSidebarOpen = false;
      this.courseSlug = params.get('courseSlug') || '';
      this.lessonSlug = params.get('lessonSlug') || '';
      this.loadCourseAndLessonDetails();
    });
  }

  t(key: string): string {
    return this.langService.translate(key);
  }

  get courseProgress(): number {
    return this.enrollment?.progress_percentage || 0;
  }

  get isCurrentLessonComplete(): boolean {
    return !!this.currentLesson && this.completedLessonIds.has(this.currentLesson.id);
  }

  get isLastLesson(): boolean {
    const lessons = this.currentCourse?.lessons || [];
    return !!this.currentLesson && lessons.findIndex(
      lesson => lesson.id === this.currentLesson?.id
    ) === lessons.length - 1;
  }

  isLessonComplete(lessonId: number): boolean {
    return this.completedLessonIds.has(lessonId);
  }

  toggleSidebar(): void {
    this.isSidebarOpen = !this.isSidebarOpen;
  }

  closeSidebar(): void {
    this.isSidebarOpen = false;
  }

  completeCurrentLesson(): void {
    if (!this.currentCourse || !this.currentLesson) return;

    if (!this.enrollment) {
      this.progressError = 'Enroll in this course before completing lessons.';
      this.router.navigate(['/courses', this.currentCourse.slug]);
      return;
    }

    if (this.isCurrentLessonComplete) {
      this.goToNextLesson();
      return;
    }

    this.isCompleting = true;
    this.progressError = '';
    this.courseService.markLessonComplete(
      this.enrollment.id,
      this.currentLesson.id
    ).subscribe({
      next: progress => {
        this.completedLessonIds.add(this.currentLesson!.id);
        this.enrollment = {
          ...this.enrollment!,
          progress_percentage: progress.progress_percentage,
        };
        this.isCompleting = false;
        this.progressMessage = progress.progress_percentage >= 100
          ? 'Course completed. Your certificate is now available.'
          : `Lesson completed. Course progress is now ${progress.progress_percentage}%.`;
        this.goToNextLesson();
      },
      error: error => {
        this.isCompleting = false;
        this.progressError =
          error.error?.detail || 'Unable to save lesson progress.';
      },
    });
  }

  private loadCourseAndLessonDetails(): void {
    this.progressMessage = '';
    this.progressError = '';
    this.courseService.getCourses().subscribe({
      next: courses => {
        const foundCourse = courses.find(course => course.slug === this.courseSlug);
        if (!foundCourse) {
          this.progressError = 'Course not found.';
          return;
        }

        this.currentCourse = foundCourse;
        const lessons = foundCourse.lessons || [];
        const foundLesson = lessons.find(
          lesson => lesson.slug === this.lessonSlug
        ) || lessons[0];

        this.directVideoUrl = '';
        if (foundLesson?.video_url && this.isDirectVideo(foundLesson.video_url)) {
          this.directVideoUrl = foundLesson.video_url;
          this.currentLesson = foundLesson;
        } else if (foundLesson?.video_url) {
          const embedUrl = this.createEmbedUrl(foundLesson.video_url);
          this.currentLesson = {
            ...foundLesson,
            safeVideoUrl: this.sanitizer.bypassSecurityTrustResourceUrl(embedUrl),
          };
        } else {
          this.currentLesson = foundLesson || null;
        }
        this.loadProgress();
      },
      error: () => {
        this.progressError = 'Unable to load this course.';
      },
    });
  }

  private isDirectVideo(url: string): boolean {
    return /\.(mp4|webm|ogg)(?:$|[?#])/i.test(url);
  }

  private createEmbedUrl(videoUrl: string): string {
    let embedUrl = videoUrl.trim();
    const shortMatch = embedUrl.match(/youtu\.be\/([^?&#/]+)/);
    const watchMatch = embedUrl.match(/[?&]v=([^?&#/]+)/);
    const shortsMatch = embedUrl.match(/youtube\.com\/shorts\/([^?&#/]+)/);
    const videoId = shortMatch?.[1] || watchMatch?.[1] || shortsMatch?.[1];

    if (videoId) {
      embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}`;
    } else {
      embedUrl = embedUrl
        .replace('www.youtube.com/embed/', 'www.youtube-nocookie.com/embed/')
        .replace('youtube.com/embed/', 'www.youtube-nocookie.com/embed/');
    }

    const separator = embedUrl.includes('?') ? '&' : '?';
    return `${embedUrl}${separator}playsinline=1&rel=0`;
  }

  private loadProgress(): void {
    if (!this.currentCourse) return;

    this.courseService.getUserEnrollments().subscribe({
      next: enrollments => {
        this.enrollment = enrollments.find(
          item => item.course.id === this.currentCourse?.id
        ) || null;
        this.completedLessonIds.clear();

        if (!this.enrollment) return;
        this.courseService.getUserProgress().subscribe({
          next: progressItems => {
            progressItems
              .filter(item => item.enrollment === this.enrollment?.id && item.is_completed)
              .forEach(item => this.completedLessonIds.add(item.lesson));
          },
          error: () => {
            this.progressError = 'Unable to load completed lessons.';
          },
        });
      },
      error: () => {
        this.progressError = 'Unable to load your course enrollment.';
      },
    });
  }

  private goToNextLesson(): void {
    const lessons = this.currentCourse?.lessons || [];
    const currentIndex = lessons.findIndex(
      lesson => lesson.id === this.currentLesson?.id
    );
    const nextLesson = lessons[currentIndex + 1];

    if (nextLesson && this.currentCourse) {
      this.router.navigate([
        '/courses',
        this.currentCourse.slug,
        'lessons',
        nextLesson.slug,
      ]);
      return;
    }

    if (this.courseProgress >= 100) {
      this.router.navigate(['/my-courses']);
    }
  }
}
