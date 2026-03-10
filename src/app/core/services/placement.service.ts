import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';

export interface EligiblePlacement {
  id: string;
  companyName: string;
  industry: string;
  position: string;
  salary: number;
  cgpaRequired: number;
  coursesAllowed: string[];
  departmentsAllowed: string[];
  skills: string[];
  jobDescription: string;
  applicationDeadline: Date;
  isEligible: boolean;
  eligibilityReason?: string;
}

export interface Application {
  id: string;
  studentId: string;
  companyId: string;
  companyName: string;
  position: string;
  status: 'applied' | 'shortlisted' | 'rejected' | 'onhold' | 'accepted';
  appliedDate: Date;
  statusUpdatedDate?: Date;
  notes?: string;
}

export interface ApplicationResponse {
  success: boolean;
  message: string;
  applicationId?: string;
}

@Injectable({
  providedIn: 'root'
})
export class PlacementService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/api/students';

  private eligiblePlacementsSubject = new BehaviorSubject<EligiblePlacement[]>([]);
  public eligiblePlacements$ = this.eligiblePlacementsSubject.asObservable();

  private applicationsSubject = new BehaviorSubject<Application[]>([]);
  public applications$ = this.applicationsSubject.asObservable();

  constructor() {
    this.loadEligiblePlacements();
    this.loadApplications();
  }

  /**
   * Fetch eligible placements for the student
   */
  getEligiblePlacements(): Observable<EligiblePlacement[]> {
    return this.http.get<EligiblePlacement[]>(`${this.apiUrl}/eligible-placements`).pipe(
      tap(placements => {
        this.eligiblePlacementsSubject.next(placements);
        localStorage.setItem('eligiblePlacements', JSON.stringify(placements));
      }),
      catchError(error => {
        console.error('Error fetching eligible placements:', error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Get cached eligible placements
   */
  getCachedEligiblePlacements(): EligiblePlacement[] {
    return this.eligiblePlacementsSubject.value;
  }

  /**
   * Apply for a company/position
   */
  applyForPlacement(companyId: string): Observable<ApplicationResponse> {
    return this.http.post<ApplicationResponse>(`${this.apiUrl}/apply`, { companyId }).pipe(
      tap(response => {
        if (response.success) {
          // Reload applications after successful apply
          this.getApplications().subscribe();
        }
      }),
      catchError(error => {
        console.error('Error applying for placement:', error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Fetch student's applications
   */
  getApplications(): Observable<Application[]> {
    return this.http.get<Application[]>(`${this.apiUrl}/applications`).pipe(
      tap(applications => {
        this.applicationsSubject.next(applications);
        localStorage.setItem('studentApplications', JSON.stringify(applications));
      }),
      catchError(error => {
        console.error('Error fetching applications:', error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Get cached applications
   */
  getCachedApplications(): Application[] {
    return this.applicationsSubject.value;
  }

  /**
   * Get application statistics
   */
  getApplicationStats() {
    const applications = this.applicationsSubject.value;
    return {
      total: applications.length,
      applied: applications.filter(a => a.status === 'applied').length,
      shortlisted: applications.filter(a => a.status === 'shortlisted').length,
      rejected: applications.filter(a => a.status === 'rejected').length,
      accepted: applications.filter(a => a.status === 'accepted').length
    };
  }

  /**
   * Load eligible placements from localStorage on init
   */
  private loadEligiblePlacements(): void {
    const data = localStorage.getItem('eligiblePlacements');
    if (data) {
      try {
        this.eligiblePlacementsSubject.next(JSON.parse(data));
      } catch (error) {
        console.error('Error parsing eligible placements:', error);
      }
    }
  }

  /**
   * Load applications from localStorage on init
   */
  private loadApplications(): void {
    const data = localStorage.getItem('studentApplications');
    if (data) {
      try {
        this.applicationsSubject.next(JSON.parse(data));
      } catch (error) {
        console.error('Error parsing applications:', error);
      }
    }
  }

  /**
   * Clear placement data
   */
  clearData(): void {
    this.eligiblePlacementsSubject.next([]);
    this.applicationsSubject.next([]);
    localStorage.removeItem('eligiblePlacements');
    localStorage.removeItem('studentApplications');
  }
}
