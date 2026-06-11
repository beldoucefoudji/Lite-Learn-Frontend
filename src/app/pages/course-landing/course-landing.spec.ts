import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { CourseLanding } from './course-landing';
import { CourseService, Course, Lesson } from '../../services/course';

describe('CourseLanding', () => {
  let component: CourseLanding;
  let fixture: ComponentFixture<CourseLanding>;
  let courseService: jasmine.SpyObj<CourseService>;
  let router: jasmine.SpyObj<Router>;
  let activatedRoute: any;

  const mockCourse: Course = {
    id: 1,
    title: 'Web Development 101',
    slug: 'web-dev-101',
    category: 'web_dev',
    description: 'Learn web development from scratch',
    thumbnail_url: 'https://example.com/image.jpg',
    lessons: [
      {
        id: 1,
        title: 'Getting Started',
        slug: 'getting-started',
        content: 'Welcome to the course...',
        video_url: 'https://youtube.com/watch?v=123',
        order: 1
      },
      {
        id: 2,
        title: 'HTML Basics',
        slug: 'html-basics',
        content: 'Learn HTML fundamentals...',
        video_url: 'https://youtube.com/watch?v=456',
        order: 2
      }
    ]
  };

  beforeEach(async () => {
    const courseServiceSpy = jasmine.createSpyObj('CourseService', [
      'getCourseBySlug',
      'getUserEnrollments',
      'enrollInCourse'
    ]);
    const routerSpy = jasmine.createSpyObj('Router', ['navigate']);
    const activatedRouteMock = {
      paramMap: of({ get: (key: string) => key === 'slug' ? 'web-dev-101' : null })
    };

    await TestBed.configureTestingModule({
      imports: [CourseLanding],
      providers: [
        { provide: CourseService, useValue: courseServiceSpy },
        { provide: Router, useValue: routerSpy },
        { provide: ActivatedRoute, useValue: activatedRouteMock }
      ]
    }).compileComponents();

    courseService = TestBed.inject(CourseService) as jasmine.SpyObj<CourseService>;
    router = TestBed.inject(Router) as jasmine.SpyObj<Router>;
    activatedRoute = TestBed.inject(ActivatedRoute);

    fixture = TestBed.createComponent(CourseLanding);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load course on init', () => {
    courseService.getCourseBySlug.and.returnValue(of(mockCourse));
    courseService.getUserEnrollments.and.returnValue(of([]));

    fixture.detectChanges();

    expect(courseService.getCourseBySlug).toHaveBeenCalledWith('web-dev-101');
    expect(component.course).toEqual(mockCourse);
  });

  it('should get first lesson for preview', () => {
    component.course = mockCourse;
    const firstLesson = component.getFirstLesson();
    expect(firstLesson).toEqual(mockCourse.lessons?.[0]);
  });

  it('should get locked lessons excluding first', () => {
    component.course = mockCourse;
    const lockedLessons = component.getLockedLessons();
    expect(lockedLessons.length).toBe(1);
    expect(lockedLessons[0].slug).toBe('html-basics');
  });

  it('should navigate to login on locked lesson click', () => {
    component.onLockedLessonClick();
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });
});
