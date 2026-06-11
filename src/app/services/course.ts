import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// Matching your exact Django models fields
export interface Course {
  id: number;
  title: string;
  slug: string;
  category: 'web_dev' | 'programming';
  description: string;
  thumbnail_url?: string;
  lessons?: Lesson[];
  quizzes?: Quiz[];
}

@Injectable({
  providedIn: 'root'
})
export class CourseService {
  private apiUrl = 'http://127.0.0.1:8000/api/courses/';
  
  // Base API url to hit other endpoints like /api/enrollments/
  private baseUrl = 'http://127.0.0.1:8000/api';

  constructor(private http: HttpClient) {}

  // Fetches real database entries from Django REST Framework
  getCourses(): Observable<Course[]> {
    return this.http.get<Course[]>(this.apiUrl);
  }

  // NEW: Fetch a single course by slug for the course landing view
  getCourseBySlug(slug: string): Observable<Course> {
    return this.http.get<Course>(`${this.apiUrl}${slug}/`);
  }

  // NEW: Enroll a user in a course
  enrollInCourse(courseId: number): Observable<Enrollment> {
    return this.http.post<Enrollment>(`${this.baseUrl}/enrollments/`, {
      course_id: courseId
    });
  }

  // NEW: Mark a lesson as complete and update progress
  markLessonComplete(enrollmentId: number, lessonId: number): Observable<ProgressUpdate> {
    return this.http.post<ProgressUpdate>(`${this.baseUrl}/progress/`, {
      enrollment: enrollmentId,
      lesson: lessonId,
      is_completed: true
    });
  }

  getUserProgress(): Observable<ProgressUpdate[]> {
    return this.http.get<ProgressUpdate[]>(`${this.baseUrl}/progress/`);
  }

  getUserEnrollments(): Observable<Enrollment[]> {
    return this.http.get<Enrollment[]>(`${this.baseUrl}/enrollments/`);
  }

  getUserProfile(): Observable<UserProfile> {
    return this.http.get<UserProfile>(`${this.baseUrl}/auth/profile/`);
  }

  updateUserProfile(profile: Partial<UserProfile>): Observable<UserProfile> {
    return this.http.patch<UserProfile>(`${this.baseUrl}/auth/profile/`, profile);
  }

  uploadProfilePicture(file: File): Observable<{ avatar_url: string }> {
    const formData = new FormData();
    formData.append('avatar', file);
    return this.http.post<{ avatar_url: string }>(
      `${this.baseUrl}/auth/profile/avatar/`,
      formData
    );
  }

  removeProfilePicture(): Observable<{ avatar_url: string }> {
    return this.http.delete<{ avatar_url: string }>(
      `${this.baseUrl}/auth/profile/avatar/`
    );
  }

  changePassword(payload: {
    current_password: string;
    new_password: string;
  }): Observable<{ detail: string; token: string }> {
    return this.http.post<{ detail: string; token: string }>(
      `${this.baseUrl}/auth/password/`,
      payload
    );
  }
}

export interface Lesson {
  id: number;
  title: string;
  slug: string;
  content: string;
  video_url?: string;
  order: number;
}

export interface Quiz {
  id: number;
  title: string;
  passing_score: number;
  questions?: QuizQuestion[];
}

export interface QuizQuestion {
  id: number;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
}

export interface UserProfile {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  total_courses: number;
  completed_lessons: number;
  total_lessons: number;
  progress_percentage: number;
  day_streak?: number;
  points_earned?: number;
  learning_hours?: number;
  completed_courses?: number;
  skills?: string[];
  linked_accounts?: {
    github: boolean;
  };
  is_staff?: boolean;
  is_superuser?: boolean;
  profile?: {
    bio: string;
    avatar_url: string;
    role: 'student' | 'premium' | 'instructor';
    email_notifications: boolean;
    push_notifications: boolean;
    course_announcements: boolean;
    deadline_reminders: boolean;
    forum_replies: boolean;
    theme: 'light' | 'dark' | 'system';
    autoplay_next_lesson: boolean;
    caption_language: string;
  };
}

export interface Enrollment {
  id: number;
  course: Course; 
  progress_percentage: number; 
  last_accessed: string;
  current_topic_title?: string;
}

export interface ProgressUpdate {
  id?: number;
  enrollment: number;
  lesson: number;
  is_completed: boolean;
  progress_percentage: number;
  last_accessed?: string;
}
