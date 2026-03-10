import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';
import { Student } from '../models/student.model';

export interface StudentProfile extends Student {
  resumeFileName?: string;
  resumeUploadedDate?: Date;
}

export interface ResumeUploadResponse {
  success: boolean;
  message: string;
  resumeUrl?: string;
  fileName?: string;
}

@Injectable({
  providedIn: 'root'
})
export class StudentService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/api/students';
  
  private studentProfileSubject = new BehaviorSubject<StudentProfile | null>(null);
  public studentProfile$ = this.studentProfileSubject.asObservable();

  constructor() {
    this.loadStudentProfile();
  }

  /**
   * Get current cached student
   */
  getCurrentStudent(): Observable<StudentProfile | null> {
    return new Observable(observer => {
      observer.next(this.studentProfileSubject.value);
      observer.complete();
    });
  }

  /**
   * Fetch student profile from API
   */
  getStudentProfile(): Observable<StudentProfile> {
    return this.http.get<StudentProfile>(`${this.apiUrl}/profile`).pipe(
      tap(profile => {
        this.studentProfileSubject.next(profile);
        localStorage.setItem('studentProfile', JSON.stringify(profile));
      }),
      catchError(error => {
        console.error('Error fetching student profile:', error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Update student profile
   */
  updateStudentProfile(profile: Partial<StudentProfile>): Observable<StudentProfile> {
    return this.http.put<StudentProfile>(`${this.apiUrl}/profile`, profile).pipe(
      tap(updatedProfile => {
        this.studentProfileSubject.next(updatedProfile);
        localStorage.setItem('studentProfile', JSON.stringify(updatedProfile));
      }),
      catchError(error => {
        console.error('Error updating student profile:', error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Upload resume file
   */
  uploadResume(file: File): Observable<ResumeUploadResponse> {
    const formData = new FormData();
    formData.append('resume', file);

    return this.http.post<ResumeUploadResponse>(`${this.apiUrl}/upload-resume`, formData).pipe(
      tap(response => {
        if (response.success && this.studentProfileSubject.value) {
          const updatedProfile = {
            ...this.studentProfileSubject.value,
            resumeUrl: response.resumeUrl,
            resumeFileName: response.fileName
          };
          this.studentProfileSubject.next(updatedProfile);
          localStorage.setItem('studentProfile', JSON.stringify(updatedProfile));
        }
      }),
      catchError(error => {
        console.error('Error uploading resume:', error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Get current resume file name
   */
  getCurrentResumeFileName(): string | null {
    const profile = this.studentProfileSubject.value;
    return profile?.resumeFileName || null;
  }

  /**
   * Load student profile from localStorage on service init
   */
  private loadStudentProfile(): void {
    const profileData = localStorage.getItem('studentProfile');
    if (profileData) {
      try {
        this.studentProfileSubject.next(JSON.parse(profileData));
      } catch (error) {
        console.error('Error parsing stored student profile:', error);
      }
    }
  }

  /**
   * Get cached profile
   */
  getCachedProfile(): StudentProfile | null {
    return this.studentProfileSubject.value;
  }

  /**
   * Clear student profile data
   */
  clearProfile(): void {
    this.studentProfileSubject.next(null);
    localStorage.removeItem('studentProfile');
  }
}
