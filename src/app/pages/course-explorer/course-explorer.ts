import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CourseService, Course } from '../../services/course';
import { AuthService } from '../../services/auth';
import { Router, RouterModule } from '@angular/router';
import { Navbar } from '../../components/navbar/navbar';
import { LanguageService } from '../../services/language.service';
import { Footer } from '../../components/footer/footer';

interface CourseMeta {
  category: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  duration: 'short' | 'long';
  rating: string;
}

const COURSE_METADATA: CourseMeta[] = [
  { category: 'Development', level: 'Intermediate', duration: 'long', rating: '4.9 (1.2k)' },
  { category: 'Design', level: 'Beginner', duration: 'short', rating: '4.8 (850)' },
  { category: 'Engineering', level: 'Advanced', duration: 'long', rating: '4.7 (520)' },
  { category: 'Business', level: 'Intermediate', duration: 'short', rating: '4.6 (310)' },
  { category: 'Development', level: 'Advanced', duration: 'long', rating: '4.9 (2.1k)' },
  { category: 'Marketing', level: 'Beginner', duration: 'short', rating: '4.5 (420)' },
];

@Component({
  selector: 'app-course-explorer',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, Navbar, Footer],
  templateUrl: './course-explorer.html',
  styleUrls: ['./course-explorer.css']
})
export class CourseExplorer implements OnInit {
  allCourses: Course[] = [];
  filteredCourses: Course[] = [];
  searchQuery = '';
  selectedCategory = 'all';
  selectedLevel = 'all';
  selectedDuration = 'all';
  isLoggedIn = false;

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
    this.isLoggedIn = this.authService.isLoggedIn();
    this.authService.isLoggedIn$.subscribe(value => {
      this.isLoggedIn = value;
    });
    this.loadCourses();
  }

  loadCourses(): void {
    this.courseService.getCourses().subscribe({
      next: courses => {
        this.allCourses = courses;
        this.filterCourses();
      },
      error: () => {
        this.allCourses = [];
        this.filteredCourses = [];
      }
    });
  }

  filterCourses(): void {
    const query = this.searchQuery.trim().toLowerCase();
    this.filteredCourses = this.allCourses.filter((course, index) => {
      const meta = this.courseMeta(course, index);
      const matchesSearch = !query ||
        course.title.toLowerCase().includes(query) ||
        course.description.toLowerCase().includes(query);
      const matchesCategory = this.selectedCategory === 'all' ||
        course.category === this.selectedCategory;
      const matchesLevel = this.selectedLevel === 'all' ||
        meta.level === this.selectedLevel;
      const matchesDuration = this.selectedDuration === 'all' ||
        meta.duration === this.selectedDuration;
      return matchesSearch && matchesCategory && matchesLevel && matchesDuration;
    });
  }

  courseMeta(course: Course, visibleIndex: number): CourseMeta {
    const originalIndex = this.allCourses.findIndex(item => item.id === course.id);
    const index = originalIndex >= 0 ? originalIndex : visibleIndex;
    return COURSE_METADATA[index % COURSE_METADATA.length];
  }

  selectCourse(course: Course): void {
    if (!this.isLoggedIn) {
      this.router.navigate(['/login'], {
        queryParams: { returnUrl: `/courses/${course.slug}` }
      });
      return;
    }
    this.router.navigate(['/courses', course.slug]);
  }

  logout(): void {
    this.authService.logout();
    this.isLoggedIn = false;
    this.router.navigate(['/']);
  }
}
