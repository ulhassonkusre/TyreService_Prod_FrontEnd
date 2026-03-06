import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { PaymentService, VerifyPaymentRequest } from '../services/payment.service';

declare var Razorpay: any;

@Component({
  selector: 'app-payment',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSnackBarModule
  ],
  templateUrl: './payment.html',
  styleUrls: ['./payment.css']
})
export class PaymentComponent implements OnInit {
  @Input() bookingId!: number;
  @Input() amount: number = 500; // Default amount
  @Output() paymentSuccess = new EventEmitter<any>();
  @Output() paymentClose = new EventEmitter<void>();

  paymentForm: FormGroup;
  isProcessing = false;
  paymentStatus: 'pending' | 'success' | 'failed' = 'pending';

  constructor(
    private fb: FormBuilder,
    private paymentService: PaymentService,
    private snackBar: MatSnackBar
  ) {
    this.paymentForm = this.fb.group({
      cardNumber: ['', [Validators.required, Validators.pattern(/^\d{16}$/)]],
      expiryDate: ['', [Validators.required, Validators.pattern(/^\d{2}\/\d{2}$/)]],
      cvv: ['', [Validators.required, Validators.pattern(/^\d{3}$/)]]
    });
  }

  ngOnInit(): void {
    // Auto-open Razorpay payment gateway when component loads
    setTimeout(() => {
      this.openRazorpay();
    }, 500);
  }

  openRazorpay(): void {
    this.isProcessing = true;

    // Create order on backend
    this.paymentService.createPaymentOrder({
      bookingId: this.bookingId,
      amount: this.amount,
      currency: 'INR'
    }).subscribe({
      next: (order) => {
        this.initiateRazorpayPayment(order);
      },
      error: (err) => {
        this.isProcessing = false;
        this.paymentStatus = 'failed';
        this.snackBar.open('Failed to create payment order. Please try again.', 'Close', { duration: 3000 });
      }
    });
  }

  private initiateRazorpayPayment(order: any): void {
    const options = {
      key: 'rzp_test_xxxxxxxxxx', // Replace with your Razorpay key
      amount: order.amount * 100, // Amount in paise
      currency: order.currency,
      name: 'TyreService',
      description: 'Booking Payment',
      order_id: order.id,
      handler: (response: any) => this.handlePaymentSuccess(response, order),
      prefill: {
        name: 'Customer',
        email: 'customer@example.com',
        contact: '9999999999'
      },
      theme: {
        color: '#1976d2'
      },
      modal: {
        ondismiss: () => {
          this.isProcessing = false;
          this.snackBar.open('Payment cancelled', 'Close', { duration: 2000 });
        }
      }
    };

    const rzp = new Razorpay(options);
    rzp.open();
  }

  private handlePaymentSuccess(response: any, order: any): void {
    const verifyRequest: VerifyPaymentRequest = {
      razorpay_order_id: response.razorpay_order_id,
      razorpay_payment_id: response.razorpay_payment_id,
      razorpay_signature: response.razorpay_signature,
      bookingId: this.bookingId
    };

    this.paymentService.verifyPayment(verifyRequest).subscribe({
      next: (verifiedPayment) => {
        this.isProcessing = false;
        this.paymentStatus = 'success';
        this.snackBar.open('Payment successful!', 'Close', { duration: 3000 });
        this.paymentSuccess.emit(verifiedPayment);
      },
      error: (err) => {
        this.isProcessing = false;
        this.paymentStatus = 'failed';
        this.snackBar.open('Payment verification failed. Please contact support.', 'Close', { duration: 5000 });
      }
    });
  }

  close(): void {
    this.paymentClose.emit();
  }
}
