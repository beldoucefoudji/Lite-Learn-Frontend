import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Navbar } from '../../components/navbar/navbar';
import { Footer } from '../../components/footer/footer';
import {
  AdminCourse,
  AdminLesson,
  AdminService,
  AdminUser,
} from '../../services/admin';

type AdminTab = 'users' | 'courses' | 'lessons';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, Navbar, Footer],
  templateUrl: './admin-dashboard.html',
  styleUrls: ['./admin-dashboard.css'],
})
export class AdminDashboard implements OnInit {
  activeTab: AdminTab = 'users';
  users: AdminUser[] = [];
  courses: AdminCourse[] = [];
  lessons: AdminLesson[] = [];
  isLoading = true;
  isSaving = false;
  message = '';
  errorMessage = '';

  userForm = this.emptyUser();
  courseForm = this.emptyCourse();
  lessonForm = this.emptyLesson();
  editingUserId: number | null = null;
  editingCourseId: number | null = null;
  editingLessonId: number | null = null;

  constructor(private adminService: AdminService) {}

  ngOnInit(): void {
    this.loadAll();
  }

  setTab(tab: AdminTab): void {
    this.activeTab = tab;
    this.clearNotices();
  }

  saveUser(): void {
    this.isSaving = true;
    this.clearNotices();
    const request = this.editingUserId
      ? this.adminService.updateUser(this.editingUserId, this.userForm)
      : this.adminService.createUser(this.userForm);

    request.subscribe({
      next: () => {
        this.message = this.editingUserId ? 'User updated.' : 'User created.';
        this.resetUserForm();
        this.adminService.getUsers().subscribe(users => this.users = users);
        this.isSaving = false;
      },
      error: error => this.handleError(error, 'Unable to save the user.'),
    });
  }

  editUser(user: AdminUser): void {
    this.editingUserId = user.id;
    this.userForm = {
      ...user,
      password: '',
    };
    this.clearNotices();
  }

  toggleUserStatus(user: AdminUser): void {
    this.adminService.updateUser(user.id, {
      is_active: !user.is_active,
    }).subscribe({
      next: updated => {
        Object.assign(user, updated);
        this.message = updated.is_active ? 'User unblocked.' : 'User blocked.';
      },
      error: error => this.handleError(error, 'Unable to change user status.'),
    });
  }

  deleteUser(user: AdminUser): void {
    if (!confirm(`Delete ${user.username}? This cannot be undone.`)) return;
    this.adminService.deleteUser(user.id).subscribe({
      next: () => {
        this.users = this.users.filter(item => item.id !== user.id);
        this.message = 'User deleted.';
      },
      error: error => this.handleError(error, 'Unable to delete the user.'),
    });
  }

  saveCourse(): void {
    this.isSaving = true;
    this.clearNotices();
    const request = this.editingCourseId
      ? this.adminService.updateCourse(this.editingCourseId, this.courseForm)
      : this.adminService.createCourse(this.courseForm);

    request.subscribe({
      next: () => {
        this.message = this.editingCourseId ? 'Course updated.' : 'Course created.';
        this.resetCourseForm();
        this.reloadCoursesAndLessons();
        this.isSaving = false;
      },
      error: error => this.handleError(error, 'Unable to save the course.'),
    });
  }

  editCourse(course: AdminCourse): void {
    this.editingCourseId = course.id;
    this.courseForm = { ...course };
    this.clearNotices();
  }

  deleteCourse(course: AdminCourse): void {
    if (!confirm(`Delete ${course.title} and all of its lessons?`)) return;
    this.adminService.deleteCourse(course.id).subscribe({
      next: () => {
        this.message = 'Course deleted.';
        this.reloadCoursesAndLessons();
      },
      error: error => this.handleError(error, 'Unable to delete the course.'),
    });
  }

  saveLesson(): void {
    this.isSaving = true;
    this.clearNotices();
    const request = this.editingLessonId
      ? this.adminService.updateLesson(this.editingLessonId, this.lessonForm)
      : this.adminService.createLesson(this.lessonForm);

    request.subscribe({
      next: () => {
        this.message = this.editingLessonId ? 'Lesson updated.' : 'Lesson created.';
        this.resetLessonForm();
        this.reloadCoursesAndLessons();
        this.isSaving = false;
      },
      error: error => this.handleError(error, 'Unable to save the lesson.'),
    });
  }

  editLesson(lesson: AdminLesson): void {
    this.editingLessonId = lesson.id;
    this.lessonForm = { ...lesson };
    this.clearNotices();
  }

  deleteLesson(lesson: AdminLesson): void {
    if (!confirm(`Delete ${lesson.title}?`)) return;
    this.adminService.deleteLesson(lesson.id).subscribe({
      next: () => {
        this.lessons = this.lessons.filter(item => item.id !== lesson.id);
        this.courses = this.courses.map(course => course.id === lesson.course
          ? { ...course, lesson_count: Math.max(0, course.lesson_count - 1) }
          : course
        );
        this.message = 'Lesson deleted.';
      },
      error: error => this.handleError(error, 'Unable to delete the lesson.'),
    });
  }

  resetUserForm(): void {
    this.editingUserId = null;
    this.userForm = this.emptyUser();
  }

  resetCourseForm(): void {
    this.editingCourseId = null;
    this.courseForm = this.emptyCourse();
  }

  resetLessonForm(): void {
    this.editingLessonId = null;
    this.lessonForm = this.emptyLesson();
  }

  private loadAll(): void {
    let completed = 0;
    const finish = () => {
      completed += 1;
      if (completed === 3) this.isLoading = false;
    };
    this.adminService.getUsers().subscribe({
      next: users => this.users = users,
      error: error => this.handleError(error, 'Unable to load users.'),
      complete: finish,
    });
    this.adminService.getCourses().subscribe({
      next: courses => this.courses = courses,
      error: error => this.handleError(error, 'Unable to load courses.'),
      complete: finish,
    });
    this.adminService.getLessons().subscribe({
      next: lessons => this.lessons = lessons,
      error: error => this.handleError(error, 'Unable to load lessons.'),
      complete: finish,
    });
  }

  private reloadCoursesAndLessons(): void {
    this.adminService.getCourses().subscribe(courses => this.courses = courses);
    this.adminService.getLessons().subscribe(lessons => this.lessons = lessons);
  }

  private handleError(error: any, fallback: string): void {
    this.isSaving = false;
    const details = error.error;
    if (details && typeof details === 'object') {
      const first = Object.values(details).flat()[0];
      this.errorMessage = typeof first === 'string' ? first : fallback;
    } else {
      this.errorMessage = fallback;
    }
  }

  private clearNotices(): void {
    this.message = '';
    this.errorMessage = '';
  }

  private emptyUser(): Partial<AdminUser> {
    return {
      username: '',
      email: '',
      first_name: '',
      last_name: '',
      password: '',
      is_active: true,
      is_staff: false,
    };
  }

  private emptyCourse(): Partial<AdminCourse> {
    return {
      title: '',
      slug: '',
      category: 'web_dev',
      description: '',
      thumbnail_url: '',
    };
  }

  private emptyLesson(): Partial<AdminLesson> {
    return {
      course: 0,
      title: '',
      slug: '',
      content: '',
      video_url: '',
      order: 1,
    };
  }
}
