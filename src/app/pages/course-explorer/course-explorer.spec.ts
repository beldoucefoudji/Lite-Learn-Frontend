import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CourseExplorer } from './course-explorer';

describe('CourseExplorer', () => {
  let component: CourseExplorer;
  let fixture: ComponentFixture<CourseExplorer>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CourseExplorer],
    }).compileComponents();

    fixture = TestBed.createComponent(CourseExplorer);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
