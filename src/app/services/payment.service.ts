import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface PaymentResponse {
  id: number;
  bookingId: number;
  amount: number;
  currency: string;
  status: string;
  paymentMethod: string;
  createdAt: string;
}

export interface CreatePaymentRequest {
  bookingId: number;
  amount: number;
  currency?: string;
}

export interface VerifyPaymentRequest {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
  bookingId: number;
}

@Injectable({
  providedIn: 'root'
})
export class PaymentService {
  private baseUrl = `${environment.apiUrl}/Payment`;

  constructor(private http: HttpClient) {}

  createPaymentOrder(request: CreatePaymentRequest): Observable<PaymentResponse> {
    return this.http.post<PaymentResponse>(`${this.baseUrl}/create-order`, request)
      .pipe(
        tap(response => console.log('Payment order created:', response)),
        catchError(this.handleError)
      );
  }

  getPaymentByBooking(bookingId: number): Observable<PaymentResponse> {
    return this.http.get<PaymentResponse>(`${this.baseUrl}/booking/${bookingId}`)
      .pipe(
        tap(response => console.log('Payment details:', response)),
        catchError(this.handleError)
      );
  }

  verifyPayment(request: VerifyPaymentRequest): Observable<PaymentResponse> {
    return this.http.post<PaymentResponse>(`${this.baseUrl}/verify`, request)
      .pipe(
        tap(response => console.log('Payment verified:', response)),
        catchError(this.handleError)
      );
  }

  private handleError(error: HttpErrorResponse) {
    console.error('Payment API Error:', error);
    let errorMessage = 'Payment processing failed!';
    if (error.error instanceof ErrorEvent) {
      errorMessage = `Error: ${error.error.message}`;
    } else {
      errorMessage = error.error?.message || `Error Code: ${error.status}`;
    }
    return throwError(() => new Error(errorMessage));
  }
}
