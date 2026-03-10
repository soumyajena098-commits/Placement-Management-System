import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';
import { StudentService } from '../../../../core/services/student.service';
import { PlacementService } from '../../../../core/services/placement.service';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-student-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './student-dashboard.component.html',
  styleUrls: ['./student-dashboard.component.css']
})
export class StudentDashboardComponent implements OnInit, OnDestroy {
  studentName = '';
  studentEmail = '';
  department = '';
  cgpa = 0;
  notifications: any[] = [];
  applicationStats = { total: 0, applied: 0, shortlisted: 0, rejected: 0, accepted: 0 };
  loading = true;
  
  private authService = inject(AuthService);
  private studentService = inject(StudentService);
  private placementService = inject(PlacementService);
  private router = inject(Router);
  private destroy$ = new Subject<void>();

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    // Check authentication
    const currentUser = this.authService.currentUserValue;
    if (!currentUser) {
      this.router.navigate(['/auth/login']);
      return;
    }

    this.studentName = currentUser.name;
    this.studentEmail = currentUser.email;

    // Load student profile
    this.studentService.getStudentProfile()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (profile) => {
          this.department = profile.department;
          this.cgpa = profile.cgpa;
        },
        error: (error) => {
          console.error('Error loading profile:', error);
          const cached = this.studentService.getCachedProfile();
          if (cached) {
            this.department = cached.department;
            this.cgpa = cached.cgpa;
          }
        }
      });

    // Load application statistics
    this.placementService.getApplications()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.applicationStats = this.placementService.getApplicationStats();
          this.loadNotifications();
          this.loading = false;
        },
        error: (error) => {
          console.error('Error loading applications:', error);
          this.applicationStats = this.placementService.getApplicationStats();
          this.loading = false;
        }
      });
  }

  loadNotifications(): void {
    // Simulate notifications based on application status
    const stats = this.applicationStats;
    this.notifications = [];

    if (stats.shortlisted > 0) {
      this.notifications.push({
        type: 'success',
        message: `Congratulations! You have ${stats.shortlisted} shortlist(s) waiting for you!`,
        icon: 'fas fa-check-circle'
      });
    }

    if (stats.rejected > 0) {
      this.notifications.push({
        type: 'warning',
        message: `${stats.rejected} application(s) were not selected. Keep trying!`,
        icon: 'fas fa-exclamation-circle'
      });
    }

    if (stats.total === 0) {
      this.notifications.push({
        type: 'info',
        message: 'No applications yet. Check eligible companies and apply now!',
        icon: 'fas fa-info-circle'
      });
    }
  }

  navigateTo(route: string): void {
    this.router.navigate(['/student', route]);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}