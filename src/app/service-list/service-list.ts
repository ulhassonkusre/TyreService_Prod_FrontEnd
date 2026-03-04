import { Component, OnInit, NgZone, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';

import { BookingService } from '../services/booking.service';
import { BookingResponse } from '../models/booking.model';
import { SignalRService, NewBookingNotification } from '../services/signalr.service';

@Component({
  selector: 'app-service-list',
  standalone: true,
  imports: [
    CommonModule, 
    MatCardModule, 
    MatButtonModule, 
    MatSnackBarModule, 
    MatChipsModule, 
    MatProgressSpinnerModule,
    MatIconModule
  ],
  templateUrl: './service-list.html',
  styleUrls: ['./service-list.css']
})
export class ServiceListComponent implements OnInit, OnDestroy {
  bookings: BookingResponse[] = [];
  isLoading = true;
  private signalRSubscription?: Subscription;

  serviceTypeMap: { [key: string]: string } = {
    '1': 'Puncture Repair',
    '2': 'Tyre Replacement',
    '3': 'Battery Jump Start',
    '4': 'Towing Service'
  };

  constructor(
    private router: Router,
    private bookingService: BookingService,
    private snackBar: MatSnackBar,
    private ngZone: NgZone,
    private cdr: ChangeDetectorRef, 
    private signalRService: SignalRService
  ) {}

  ngOnInit(): void {
    this.loadBookings();
    this.listenForNewBookings();
  }

  ngOnDestroy(): void {
    this.signalRSubscription?.unsubscribe();
  }

  loadBookings(): void {
    this.isLoading = true;
    this.cdr.detectChanges();

    this.bookingService.getBookings().subscribe({
      next: (data) => {
        this.ngZone.run(() => {
          // LATEST FIRST: Sort by ID descending
          if (data) {
            this.bookings = [...data].sort((a, b) => b.id - a.id);
          } else {
            this.bookings = [];
          }
          
          this.isLoading = false;
          this.cdr.detectChanges(); 
        });
      },
      error: (err) => {
        this.ngZone.run(() => {
          this.isLoading = false;
          this.cdr.detectChanges();
        });
      }
    });
  }

  listenForNewBookings(): void {
    this.signalRSubscription = this.signalRService.newBooking$.subscribe((notification: NewBookingNotification) => {
      this.ngZone.run(() => {
        const exists = this.bookings.find(b => b.id === notification.id);
        if (!exists) {
          const newBooking: BookingResponse = {
            id: notification.id,
            vehicleNumber: notification.vehicleNumber,
            vehicleType: notification.vehicleType,
            serviceType: notification.serviceType.toString(),
            status: notification.status,
            preferredDate: new Date().toISOString(),
            preferredTime: new Date().toLocaleTimeString(),
            paymentMethod: 'Cash',
            latitude: '',
            longitude: '',
            createdAt: notification.createdAt || new Date().toISOString()
          };

          // LATEST FIRST: Add new booking to the START of the array
          this.bookings = [newBooking, ...this.bookings];
          
          this.cdr.detectChanges();
          this.snackBar.open(`🎉 New booking #${newBooking.id} received!`, 'Close', { duration: 3000 });
        }
      });
    });
  }

  cancelBooking(id: number): void {
    if (confirm('Are you sure you want to cancel this booking?')) {
      this.bookingService.cancelBooking(id).subscribe({
        next: () => {
          this.ngZone.run(() => {
            // Update status in real-time without moving position
            this.bookings = this.bookings.map(booking => 
              booking.id === id ? { ...booking, status: 'Cancelled' } : booking
            );

            this.cdr.detectChanges();
            this.snackBar.open('Booking cancelled successfully!', 'Close', { duration: 3000 });
          });
        }
      });
    }
  }

  getStatusColor(status: string): string {
    const s = status?.toLowerCase();
    if (s === 'pending') return 'accent';
    if (s === 'confirmed' || s === 'completed') return 'primary';
    if (s === 'cancelled') return 'warn';
    return 'accent';
  }

  getServiceTypeName(id: string): string {
    return this.serviceTypeMap[id] || id || 'Unknown Service';
  }

  goBack() {
    this.router.navigate(['/booking']);
  }
}