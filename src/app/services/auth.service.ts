import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { Observable, BehaviorSubject, throwError } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface AuthResponse {
  userId: number;
  email: string;
  fullName: string;
  accessToken: string;
  refreshToken: string;
  expiryMinutes: number;
}

export interface LoginRequest {
  emailOrMobile: string;
  password: string;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  mobile: string;
  password: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = `${environment.apiUrl}/auth`;
  private readonly ACCESS_TOKEN_KEY = 'access_token';
  private readonly REFRESH_TOKEN_KEY = 'refresh_token';
  private readonly USER_ID_KEY = 'user_id';
  private readonly TOKEN_EXPIRY_KEY = 'token_expiry';

  private isAuthenticatedSubject = new BehaviorSubject<boolean>(false);
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  constructor(
    private http: HttpClient,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    // Check authentication status on init
    if (isPlatformBrowser(this.platformId)) {
      this.checkAuthStatus();
    }
  }

  /**
   * Login user
   */
  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, request).pipe(
      tap(response => {
        this.storeTokens(response);
        this.isAuthenticatedSubject.next(true);
      }),
      catchError(error => {
        console.error('Login error:', error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Register new user
   */
  register(request: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, request).pipe(
      tap(response => {
        this.storeTokens(response);
        this.isAuthenticatedSubject.next(true);
      }),
      catchError(error => {
        console.error('Registration error:', error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Refresh access token
   */
  refreshToken(refreshToken: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/refresh`, { refreshToken } as RefreshTokenRequest).pipe(
      tap(response => {
        this.storeTokens(response);
      }),
      catchError(error => {
        console.error('Token refresh error:', error);
        this.logout();
        return throwError(() => error);
      })
    );
  }

  /**
   * Logout user
   */
  logout(): Observable<any> {
    const userId = this.getUserId();
    const refreshToken = this.getRefreshToken();

    // Clear local storage first
    this.clearTokens();
    this.isAuthenticatedSubject.next(false);

    // Call logout endpoint if we have credentials
    if (userId && refreshToken) {
      return this.http.post(`${this.apiUrl}/logout`, { userId, refreshToken }).pipe(
        tap(() => console.log('Logout successful')),
        catchError(error => {
          console.error('Logout error:', error);
          return throwError(() => error);
        })
      );
    }

    // Return observable that completes immediately
    return new Observable(observer => {
      observer.complete();
    });
  }

  /**
   * Check if user is authenticated
   */
  checkAuthStatus(): boolean {
    if (!isPlatformBrowser(this.platformId)) {
      return false;
    }

    const token = this.getAccessToken();
    const expiry = this.getTokenExpiry();

    if (!token || !expiry) {
      this.isAuthenticatedSubject.next(false);
      return false;
    }

    // Check if token is expired
    if (new Date() >= expiry) {
      // Token expired, try to refresh
      const refreshToken = this.getRefreshToken();
      if (refreshToken) {
        this.refreshToken(refreshToken).subscribe({
          error: () => {
            this.clearTokens();
            this.isAuthenticatedSubject.next(false);
          }
        });
        return true; // Assume authenticated while refreshing
      }

      this.clearTokens();
      this.isAuthenticatedSubject.next(false);
      return false;
    }

    this.isAuthenticatedSubject.next(true);
    return true;
  }

  /**
   * Get current user ID
   */
  getUserId(): number | null {
    if (!isPlatformBrowser(this.platformId)) {
      return null;
    }
    const userId = localStorage.getItem(this.USER_ID_KEY);
    return userId ? parseInt(userId, 10) : null;
  }

  /**
   * Get access token
   */
  getAccessToken(): string | null {
    if (!isPlatformBrowser(this.platformId)) {
      return null;
    }
    return localStorage.getItem(this.ACCESS_TOKEN_KEY);
  }

  /**
   * Get refresh token
   */
  getRefreshToken(): string | null {
    if (!isPlatformBrowser(this.platformId)) {
      return null;
    }
    return localStorage.getItem(this.REFRESH_TOKEN_KEY);
  }

  /**
   * Get token expiry date
   */
  getTokenExpiry(): Date | null {
    if (!isPlatformBrowser(this.platformId)) {
      return null;
    }
    const expiry = localStorage.getItem(this.TOKEN_EXPIRY_KEY);
    return expiry ? new Date(expiry) : null;
  }

  /**
   * Check if token is about to expire (within 5 minutes)
   */
  isTokenAboutToExpire(): boolean {
    const expiry = this.getTokenExpiry();
    if (!expiry) return true;

    const now = new Date();
    const fiveMinutes = 5 * 60 * 1000;
    return (expiry.getTime() - now.getTime()) < fiveMinutes;
  }

  /**
   * Store tokens and user info
   */
  private storeTokens(response: AuthResponse): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    localStorage.setItem(this.ACCESS_TOKEN_KEY, response.accessToken);
    localStorage.setItem(this.REFRESH_TOKEN_KEY, response.refreshToken);
    localStorage.setItem(this.USER_ID_KEY, response.userId.toString());

    // Calculate expiry time
    const expiry = new Date();
    expiry.setMinutes(expiry.getMinutes() + response.expiryMinutes);
    localStorage.setItem(this.TOKEN_EXPIRY_KEY, expiry.toISOString());
  }

  /**
   * Clear all tokens
   */
  private clearTokens(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    localStorage.removeItem(this.ACCESS_TOKEN_KEY);
    localStorage.removeItem(this.REFRESH_TOKEN_KEY);
    localStorage.removeItem(this.USER_ID_KEY);
    localStorage.removeItem(this.TOKEN_EXPIRY_KEY);
  }
}
