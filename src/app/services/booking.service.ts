import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { BookingRequest, BookingResponse } from '../models/booking.model';

@Injectable({
  providedIn: 'root'
})
export class BookingService {
  private baseUrl = `${environment.apiUrl}/Booking`;

  constructor(
    private http: HttpClient,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  private getToken(): string | null {
    if (isPlatformBrowser(this.platformId)) {
      return localStorage.getItem('token');
    }
    return null;
  }

  private getHeaders(): HttpHeaders {
    const token = this.getToken();
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {})
    });
    return headers;
  }

  private handleError(error: HttpErrorResponse) {
    console.error('API Error:', error);
    let errorMessage = 'An unknown error occurred!';
    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Server-side error
      errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`;
      if (error.error) {
        console.error('Server response:', error.error);
      }
    }
    return throwError(() => new Error(errorMessage));
  }

  /**
   * Create a new booking
   */
  createBooking(booking: BookingRequest): Observable<BookingResponse> {
    console.log('Sending booking request:', booking);
    console.log('Request URL:', `${this.baseUrl}/booking`);
    return this.http.post<BookingResponse>(`${this.baseUrl}/booking`, booking, { headers: this.getHeaders() })
      .pipe(
        tap(response => console.log('Booking response:', response)),
        catchError(this.handleError)
      );
  }

  /**
   * Get all bookings for the current user
   */
  getBookings(): Observable<BookingResponse[]> {
    return this.http.get<BookingResponse[]>(this.baseUrl, { headers: this.getHeaders() })
      .pipe(
        tap(response => console.log('Bookings response:', response)),
        catchError(this.handleError)
      );
  }

  /**
   * Get booking by ID
   */
  getBookingById(id: number): Observable<BookingResponse> {
    return this.http.get<BookingResponse>(`${this.baseUrl}/${id}`, { headers: this.getHeaders() })
      .pipe(
        tap(response => console.log('Booking response:', response)),
        catchError(this.handleError)
      );
  }

  /**
   * Cancel a booking
   */
  cancelBooking(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`, { headers: this.getHeaders() })
      .pipe(
        tap(() => console.log('Booking cancelled:', id)),
        catchError(this.handleError)
      );
  }
}
