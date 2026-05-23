import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let errorMessage = 'An unexpected error occurred';

      if (error.status === 0) {
        errorMessage = 'Unable to connect to server. Please check if the backend is running.';
      } else if (error.status === 401) {
        errorMessage = 'Invalid credentials. Please try again.';
      } else if (error.status === 403) {
        errorMessage = 'You do not have permission to perform this action.';
      } else if (error.status === 404) {
        errorMessage = 'The requested resource was not found.';
      } else if (error.status === 409) {
        // PolicyViolationException from backend
        errorMessage = error.error?.message || 'Policy violation detected.';
      } else if (error.error?.message) {
        errorMessage = error.error.message;
      }

      console.error(`[TMS Error] ${error.status}: ${errorMessage}`);
      return throwError(() => ({ status: error.status, message: errorMessage }));
    })
  );
};
