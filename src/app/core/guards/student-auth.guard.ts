import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const studentAuthGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    const user = authService.currentUserValue;
    if (user && user.role === 'student') {
      return true;
    } else {
      // User is logged in but not a student
      router.navigate(['/']);
      return false;
    }
  } else {
    // Not authenticated, redirect to login
    router.navigate(['/student/auth/login']);
    return false;
  }
};
