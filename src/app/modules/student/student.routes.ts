import { Routes } from '@angular/router';
import { StudentDashboardComponent } from './components/student-dashboard/student-dashboard.component';
import { StudentProfileComponent } from './components/student-profile/student-profile.component';
import { EligiblePlacementsComponent } from './components/eligible-placements/eligible-placements.component';
import { ApplicationsHistoryComponent } from './components/applications-history/applications-history.component';
import { StudentLoginComponent } from './components/student-login/student-login.component';
import { StudentRegistrationComponent } from './components/student-registration/student-registration.component';
import { studentAuthGuard } from '../../core/guards/student-auth.guard';

export const STUDENT_ROUTES: Routes = [
  // Public student auth routes
  {
    path: 'auth',
    children: [
      {
        path: 'login',
        component: StudentLoginComponent,
        data: { title: 'Student Login' }
      },
      {
        path: 'register',
        component: StudentRegistrationComponent,
        data: { title: 'Student Registration' }
      },
      {
        path: '',
        redirectTo: 'login',
        pathMatch: 'full'
      }
    ]
  },

  // Protected student routes
  {
    path: '',
    canActivate: [studentAuthGuard],
    children: [
      {
        path: 'dashboard',
        component: StudentDashboardComponent,
        data: { title: 'Student Dashboard' }
      },
      {
        path: 'profile',
        component: StudentProfileComponent,
        data: { title: 'Student Profile' }
      },
      {
        path: 'eligible-placements',
        component: EligiblePlacementsComponent,
        data: { title: 'Eligible Placements' }
      },
      {
        path: 'applications',
        component: ApplicationsHistoryComponent,
        data: { title: 'Application History' }
      },
      {
        path: 'resume',
        component: StudentProfileComponent,
        data: { title: 'Resume' }
      },
      {
        path: 'interviews',
        component: StudentDashboardComponent,
        data: { title: 'Interviews' }
      },
      {
        path: 'placement-drives',
        component: StudentDashboardComponent,
        data: { title: 'Placement Drives' }
      },
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      }
    ]
  },

  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full'
  }
];