import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // Grab the secure authentication token you saved when the user logged in
  const authToken = localStorage.getItem('auth_token');

  // If a token exists, clone the request headers and attach the Django authorization rule
  if (authToken) {
    const authenticatedRequest = req.clone({
      setHeaders: {
        Authorization: `Token ${authToken}` // Use 'JWT' or 'Bearer' here if using simple-jwt instead of Django TokenAuth
      }
    });
    return next(authenticatedRequest);
  }

  // If no login token exists yet, let the request pass through normally (e.g., viewing public courses)
  return next(req);
};