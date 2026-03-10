import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PlacementService, Application } from '../../../../core/services/placement.service';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-applications-history',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './applications-history.component.html',
  styleUrls: ['./applications-history.component.css']
})
export class ApplicationsHistoryComponent implements OnInit, OnDestroy {
  applications: Application[] = [];
  filteredApplications: Application[] = [];
  loading = true;
  error = '';

  // Filters & Sorting
  selectedStatus: string = '';
  sortBy: string = '';
  statuses = ['applied', 'shortlisted', 'rejected', 'onhold', 'accepted'];

  private placementService = inject(PlacementService);
  private destroy$ = new Subject<void>();

  ngOnInit(): void {
    this.loadApplications();
  }

  loadApplications(): void {
    this.loading = true;
    this.error = '';

    this.placementService.getApplications()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (applications) => {
          this.applications = applications;
          this.filteredApplications = applications;
          this.loading = false;
        },
        error: (error) => {
          this.error = error.message || 'Failed to load applications';
          const cached = this.placementService.getCachedApplications();
          if (cached.length > 0) {
            this.applications = cached;
            this.filteredApplications = cached;
          }
          this.loading = false;
        }
      });
  }

  filterByStatus(status: string): void {
    this.selectedStatus = status;
    this.applyFilters();
  }

  applyFilters(): void {
    this.filteredApplications = this.applications.filter(app => {
      return !this.selectedStatus || app.status === this.selectedStatus;
    });

    this.sortApplications();
  }

  sortApplications(): void {
    if (this.sortBy === 'recent') {
      this.filteredApplications.sort((a, b) =>
        new Date(b.appliedDate).getTime() - new Date(a.appliedDate).getTime()
      );
    } else if (this.sortBy === 'oldest') {
      this.filteredApplications.sort((a, b) =>
        new Date(a.appliedDate).getTime() - new Date(b.appliedDate).getTime()
      );
    } else if (this.sortBy === 'company') {
      this.filteredApplications.sort((a, b) =>
        a.companyName.localeCompare(b.companyName)
      );
    }
  }

  changeSortOrder(sort: string): void {
    this.sortBy = sort;
    this.sortApplications();
  }

  resetFilters(): void {
    this.selectedStatus = '';
    this.sortBy = '';
    this.filteredApplications = this.applications;
  }

  getStatusBadgeClass(status: string): string {
    const classes: { [key: string]: string } = {
      'applied': 'secondary',
      'shortlisted': 'info',
      'rejected': 'danger',
      'onhold': 'warning',
      'accepted': 'success'
    };
    return classes[status] || 'secondary';
  }

  getStatusIcon(status: string): string {
    const icons: { [key: string]: string } = {
      'applied': 'fas fa-paper-plane',
      'shortlisted': 'fas fa-star',
      'rejected': 'fas fa-times-circle',
      'onhold': 'fas fa-hourglass-half',
      'accepted': 'fas fa-check-circle'
    };
    return icons[status] || 'fas fa-circle';
  }

  getStatusStats(): { [key: string]: number } {
    const stats: { [key: string]: number } = {};
    this.statuses.forEach(status => {
      stats[status] = this.applications.filter(app => app.status === status).length;
    });
    return stats;
  }

  getFormattedDate(date: Date): string {
    return new Date(date).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  getDaysAgo(date: Date): string {
    const now = new Date();
    const appliedDate = new Date(date);
    const diffTime = Math.abs(now.getTime() - appliedDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return `${Math.floor(diffDays / 30)} months ago`;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
