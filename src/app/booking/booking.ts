import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { GoogleMapsModule } from '@angular/google-maps';
import { Router } from '@angular/router';
import { catchError } from 'rxjs/operators';
import { of } from 'rxjs';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { BookingService } from '../services/booking.service';
import { BookingRequest } from '../models/booking.model';

@Component({
  selector: 'app-booking',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    GoogleMapsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatCardModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatSnackBarModule
  ],
  templateUrl: './booking.html',
  styleUrls: ['./booking.css']
})
export class BookingComponent {

  zoom = 15;
  center: google.maps.LatLngLiteral = {
    lat: 19.0760,
    lng: 72.8777
  };

  markerPosition: google.maps.LatLngLiteral | null = null;
  isSubmitting = false;

  serviceTypes = [
    { id: 1, name: 'Puncture Repair' },
    { id: 2, name: 'Tyre Replacement' },
    { id: 3, name: 'Battery Jump Start' },
    { id: 4, name: 'Towing Service' }
  ];
  paymentMethods = ['Cash', 'UPI', 'Card'];
  bookingForm;
  constructor(
    private fb: FormBuilder,
    private router: Router,
    private bookingService: BookingService,
    private snackBar: MatSnackBar
  ){
    this.bookingForm = this.fb.group({
      vehicleNumber: ['', Validators.required],
      vehicleType: ['', Validators.required],
      serviceType: ['', Validators.required],
      preferredDate: ['', Validators.required],
      preferredTime: ['', Validators.required],
      paymentMethod: ['', Validators.required],
      notes: [''],

      // Hidden but required
      latitude: ['', Validators.required],
      longitude: ['', Validators.required]
    });
  }

  // Map click
  mapClicked(event: google.maps.MapMouseEvent) {
    if (event.latLng) {
      const lat = event.latLng.lat();
      const lng = event.latLng.lng();

      this.markerPosition = { lat, lng };

      this.bookingForm.patchValue({
        latitude: lat.toString(),
        longitude: lng.toString()
      });
    }
  }

  // GPS
  getCurrentLocation() {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(position => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;

        this.center = { lat, lng };
        this.markerPosition = { lat, lng };

        this.bookingForm.patchValue({
          latitude: lat.toString(),
          longitude: lng.toString()
        });
      });
    }
  }

  submitBooking() {
    if (!this.markerPosition) {
      this.snackBar.open('Please select location on map.', 'Close', { duration: 3000 });
      return;
    }

    if (this.bookingForm.valid && !this.isSubmitting) {
      this.isSubmitting = true;

      const bookingData: BookingRequest = {
        vehicleNumber: this.bookingForm.get('vehicleNumber')?.value || '',
        vehicleType: this.bookingForm.get('vehicleType')?.value || '',
        serviceType: parseInt(this.bookingForm.get('serviceType')?.value || '0'),
        preferredDate: this.bookingForm.get('preferredDate')?.value || '',
        preferredTime: this.bookingForm.get('preferredTime')?.value || '',
        paymentMethod: this.bookingForm.get('paymentMethod')?.value || '',
        notes: this.bookingForm.get('notes')?.value || '',
        latitude: this.bookingForm.get('latitude')?.value || '',
        longitude: this.bookingForm.get('longitude')?.value || ''
      };

      console.log('Submitting booking:', bookingData);

      this.bookingService.createBooking(bookingData).subscribe({
        next: (response) => {
          this.isSubmitting = false;
          console.log('Booking successful:', response);
          this.snackBar.open('Booking submitted successfully!', 'Close', { duration: 3000 });
          this.bookingForm.reset();
          this.markerPosition = null;
          this.center = { lat: 19.0760, lng: 72.8777 };
          this.router.navigate(['/service-list']);
        },
        error: (error) => {
          this.isSubmitting = false;
          console.error('Booking error:', error);
          this.snackBar.open('Booking failed: ' + error.message, 'Close', { duration: 5000 });
        }
      });
    }
  }
}