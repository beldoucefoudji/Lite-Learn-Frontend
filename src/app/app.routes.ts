
import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home';
import { Login } from './pages/login/login';
import { Signup } from './pages/signup/signup';
import { UserDashboard } from './pages/userdashboard/userdashboard';
import { CourseExplorer } from './pages/course-explorer/course-explorer';
import { LessonViewer } from './pages/lesson-viewer/lesson-viewer';
import { CourseLanding } from './pages/course-landing/course-landing';
import { TryNow } from './pages/try-now/try-now';
import { MyProfile } from './pages/my-profile/my-profile';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';
import { AdminDashboard } from './pages/admin-dashboard/admin-dashboard';

export const routes: Routes = [
  { path: '', component: HomeComponent, pathMatch: 'full' },
  { path: 'login', component: Login },
  { path: 'signup', component: Signup },
  { path: 'userdashboard', component: UserDashboard, canActivate: [authGuard] },
  { path: 'my-courses', component: UserDashboard, canActivate: [authGuard] },
  { path: 'my-profile', component: MyProfile, canActivate: [authGuard] },
  { path: 'admin', component: AdminDashboard, canActivate: [adminGuard] },
  { path: 'courses', component: CourseExplorer },
  { path: 'try-it', component: TryNow },
  { path: 'courses/:slug', component: CourseLanding, canActivate: [authGuard] },
  { path: 'courses/:courseSlug/lessons/:lessonSlug', component: LessonViewer, canActivate: [authGuard] },
  { path: '**', redirectTo: '' }
];
