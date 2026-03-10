import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PlacementService, EligiblePlacement, ApplicationResponse } from '../../../../core/services/placement.service';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-eligible-placements',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './eligible-placements.component.html',
  styleUrls: ['./eligible-placements.component.css']
})
export class EligiblePlacementsComponent implements OnInit, OnDestroy {
  placements: EligiblePlacement[] = [];
  filteredPlacements: EligiblePlacement[] = [];
  loading = true;
  error = '';
  successMessage = '';
  appliedCompanies: string[] = [];

  // Filters
  selectedIndustry = '';
  selectedPosition = '';
  minSalary = 0;
  industries: string[] = [];
  positions: string[] = [];

  private placementService = inject(PlacementService);
  private destroy$ = new Subject<void>();

  ngOnInit(): void {
    this.loadPlacements();
  }

  loadPlacements(): void {
    this.loading = true;
    this.error = '';

    this.placementService.getEligiblePlacements()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (placements) => {
          this.placements = placements;
          this.filteredPlacements = placements;
          this.extractFilters();
          this.loading = false;
        },
        error: (error) => {
          this.error = error.message || 'Failed to load placements';
          const cached = this.placementService.getCachedEligiblePlacements();
          if (cached.length > 0) {
            this.placements = cached;
            this.filteredPlacements = cached;
            this.extractFilters();
          }
          this.loading = false;
        }
      });
  }

  extractFilters(): void {
    const industriesSet = new Set(this.placements.map(p => p.industry));
    const positionsSet = new Set(this.placements.map(p => p.position));
    this.industries = Array.from(industriesSet);
    this.positions = Array.from(positionsSet);
  }

  applyFilters(): void {
    this.filteredPlacements = this.placements.filter(placement => {
      const matchIndustry = !this.selectedIndustry || placement.industry === this.selectedIndustry;
      const matchPosition = !this.selectedPosition || placement.position === this.selectedPosition;
      const matchSalary = placement.salary >= this.minSalary;
      return matchIndustry && matchPosition && matchSalary;
    });
  }

  resetFilters(): void {
    this.selectedIndustry = '';
    this.selectedPosition = '';
    this.minSalary = 0;
    this.filteredPlacements = this.placements;
  }

  applyForPlacement(placement: EligiblePlacement): void {
    this.placementService.applyForPlacement(placement.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: ApplicationResponse) => {
          this.successMessage = 'Application submitted successfully!';
          this.appliedCompanies.push(placement.id);
          setTimeout(() => {
            this.successMessage = '';
          }, 3000);
        },
        error: (error) => {
          this.error = error.message || 'Failed to apply for placement';
        }
      });
  }

  isEligible(placement: EligiblePlacement): boolean {
    return placement.isEligible;
  }

  hasApplied(placement: EligiblePlacement): boolean {
    return this.appliedCompanies.includes(placement.id);
  }

  getSalaryFormatted(salary: number): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(salary);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
