import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface AdminUser {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  is_active: boolean;
  is_staff: boolean;
  is_superuser: boolean;
  date_joined: string;
  last_login?: string;
  enrollment_count: number;
  password?: string;
}

export interface AdminCourse {
  id: number;
  title: string;
  slug: string;
  category: 'web_dev' | 'programming';
  description: string;
  thumbnail_url?: string;
  lesson_count: number;
}

export interface AdminLesson {
  id: number;
  course: number;
  course_title: string;
  title: string;
  slug: string;
  content: string;
  video_url?: string;
  order: number;
}

@Injectable({ providedIn: 'root' })
export class AdminService {
  
  private getBaseUrl(): string {
    const isLocal = typeof window !== 'undefined' && 
      (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
    return isLocal ? 'http://127.0.0.1:8000/api/admin' : 'https://lite-learn-backend.onrender.com/api/admin';
  }

  private baseUrl = this.getBaseUrl();

  constructor(private http: HttpClient) {}

  getUsers(): Observable<AdminUser[]> {
    return this.http.get<AdminUser[]>(`${this.baseUrl}/users/`);
  }

  createUser(user: Partial<AdminUser>): Observable<AdminUser> {
    return this.http.post<AdminUser>(`${this.baseUrl}/users/`, user);
  }

  updateUser(id: number, user: Partial<AdminUser>): Observable<AdminUser> {
    return this.http.patch<AdminUser>(`${this.baseUrl}/users/${id}/`, user);
  }

  deleteUser(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/users/${id}/`);
  }

  getCourses(): Observable<AdminCourse[]> {
    return this.http.get<AdminCourse[]>(`${this.baseUrl}/courses/`);
  }

  createCourse(course: Partial<AdminCourse>): Observable<AdminCourse> {
    return this.http.post<AdminCourse>(`${this.baseUrl}/courses/`, course);
  }

  updateCourse(id: number, course: Partial<AdminCourse>): Observable<AdminCourse> {
    return this.http.patch<AdminCourse>(`${this.baseUrl}/courses/${id}/`, course);
  }

  deleteCourse(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/courses/${id}/`);
  }

  getLessons(): Observable<AdminLesson[]> {
    return this.http.get<AdminLesson[]>(`${this.baseUrl}/lessons/`);
  }

  createLesson(lesson: Partial<AdminLesson>): Observable<AdminLesson> {
    return this.http.post<AdminLesson>(`${this.baseUrl}/lessons/`, lesson);
  }

  updateLesson(id: number, lesson: Partial<AdminLesson>): Observable<AdminLesson> {
    return this.http.patch<AdminLesson>(`${this.baseUrl}/lessons/${id}/`, lesson);
  }

  deleteLesson(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/lessons/${id}/`);
  }
}