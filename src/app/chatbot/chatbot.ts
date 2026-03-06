import { Component, OnInit, ElementRef, ViewChild, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, Validators, ReactiveFormsModule, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatCardModule } from '@angular/material/card';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { HttpClient } from '@angular/common/http';

import { BookingService } from '../services/booking.service';
import { BookingRequest, BookingResponse } from '../models/booking.model';
import { LineBreakToBrPipe } from '../pipes/line-break-to-br.pipe';
import { PaymentComponent } from '../payment';

interface Message {
  text: string;
  isBot: boolean;
  timestamp: Date;
  options?: string[];
  serviceOptions?: { id: number; name: string }[];
  showSuccess?: boolean;
}

interface ChatState {
  step: number;
  data: Partial<BookingRequest>;
}

@Component({
  selector: 'app-chatbot',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatCardModule, MatIconModule, MatSnackBarModule, LineBreakToBrPipe, PaymentComponent
  ],
  templateUrl: './chatbot.html',
  styleUrls: ['./chatbot.css']
})
export class ChatbotComponent implements OnInit {
  @ViewChild('chatContainer') private chatContainer!: ElementRef;

  chatForm: FormGroup;
  messages: Message[] = [];
  isTyping = false;
  chatVisible = false;
  isBookingComplete = false;
  showPayment = false;
  currentBookingId: number | null = null;
  bookingAmount = 500; // Default booking amount

  serviceTypes = [
    { id: 1, name: 'Puncture Repair' },
    { id: 2, name: 'Tyre Replacement' },
    { id: 3, name: 'Battery Jump Start' },
    { id: 4, name: 'Towing Service' }
  ];

  vehicleTypes = ['Car', 'Bike', 'Truck', 'Bus'];
  paymentMethods = ['Cash', 'UPI', 'Card'];

  chatState: ChatState = { step: 0, data: {} };

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private bookingService: BookingService,
    private ngZone: NgZone
  ) {
    this.chatForm = this.fb.group({
      message: ['', [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.startConversation();
  }

  private startConversation(): void {
    this.addBotMessage('👋 Welcome to TyreService! Let me help you book a service.\n\nWhat\'s your vehicle number?');
  }

  private addBotMessage(text: string, options?: string[], serviceOptions?: { id: number; name: string }[], showSuccess?: boolean): void {
    this.isTyping = true;

    setTimeout(() => {
      this.messages = [...this.messages, {
        text,
        isBot: true,
        timestamp: new Date(),
        options,
        serviceOptions,
        showSuccess
      }];
      this.isTyping = false;
      this.scrollToBottom();
    }, 600);
  }

  private addUserMessage(text: string): void {
    this.messages = [...this.messages, {
      text,
      isBot: false,
      timestamp: new Date()
    }];
    this.scrollToBottom();
  }

  private scrollToBottom(): void {
    setTimeout(() => {
      if (this.chatContainer) {
        this.chatContainer.nativeElement.scrollTop = this.chatContainer.nativeElement.scrollHeight;
      }
    }, 100);
  }

  sendMessage(): void {
    const msg = this.chatForm.value.message?.trim();
    if (!msg) return;

    this.addUserMessage(msg);
    this.chatForm.reset();
    this.processInput(msg);
  }

  onOptionClick(option: string): void {
    this.addUserMessage(option);
    this.processInput(option);
  }

  onServiceClick(serviceId: number, serviceName: string): void {
    this.chatState.data.serviceType = serviceId;
    this.addUserMessage(serviceName);
    this.processInput(serviceName);
  }

  private processInput(message: string): void {
    this.ngZone.run(() => {
      switch (this.chatState.step) {
        case 0:
          this.chatState.data.vehicleNumber = message.toUpperCase();
          this.chatState.step = 1;
          this.addBotMessage('Great! What type of vehicle do you have?', this.vehicleTypes);
          break;

        case 1:
          const vType = this.vehicleTypes.find(v => v.toLowerCase() === message.toLowerCase());
          if (vType) {
            this.chatState.data.vehicleType = vType;
            this.chatState.step = 2;
            this.addBotMessage('Perfect! What service do you need?', undefined, this.serviceTypes);
          } else {
            this.addBotMessage('Please select a valid vehicle type.', this.vehicleTypes);
          }
          break;

        case 2:
          this.chatState.step = 3;
          this.addBotMessage('When would you like the service? (YYYY-MM-DD)');
          break;

        case 3:
          const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
          const testDate = new Date(message);
          if (dateRegex.test(message) && !isNaN(testDate.getTime())) {
            this.chatState.data.preferredDate = message;
            this.chatState.step = 4;
            this.addBotMessage('What time works best? (e.g., 10:00 AM)');
          } else {
            this.addBotMessage('Invalid date format. Please use YYYY-MM-DD (e.g., 2026-03-15)');
          }
          break;

        case 4:
          const timeRegex = /^\d{1,2}:\d{2}\s*(AM|PM|am|pm)?$/;
          if (timeRegex.test(message) || message.match(/^\d{1,2}:\d{2}$/)) {
            this.chatState.data.preferredTime = message;
            this.chatState.step = 5;
            this.addBotMessage('How would you like to pay?', this.paymentMethods);
          } else {
            this.addBotMessage('Invalid time format. Please use HH:MM (e.g., 10:00 AM)');
          }
          break;

        case 5:
          const pMethod = this.paymentMethods.find(p => p.toLowerCase() === message.toLowerCase());
          if (pMethod) {
            this.chatState.data.paymentMethod = pMethod;
            this.chatState.step = 6;
            
            // Check if payment method requires online payment
            if (pMethod.toLowerCase() === 'upi' || pMethod.toLowerCase() === 'card') {
              this.addBotMessage('📍 Almost done! Please share your location for service.');
            } else {
              this.addBotMessage('📍 Almost done! Please share your location for service.');
            }
          } else {
            this.addBotMessage('Please select a valid payment method.', this.paymentMethods);
          }
          break;
      }
    });
  }

  getCurrentLocation(): void {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        pos => {
          this.chatState.data.latitude = pos.coords.latitude.toString();
          this.chatState.data.longitude = pos.coords.longitude.toString();
          this.addUserMessage(`Location Shared: ${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`);
          this.processToPaymentOrBooking();
        },
        err => {
          this.addBotMessage('Location access denied. Using default location.');
          this.chatState.data.latitude = "19.0760";
          this.chatState.data.longitude = "72.8777";
          this.processToPaymentOrBooking();
        }
      );
    }
  }

  private processToPaymentOrBooking(): void {
    const paymentMethod = this.chatState.data.paymentMethod?.toLowerCase();
    
    // If UPI or Card, show payment gateway FIRST
    if (paymentMethod === 'upi' || paymentMethod === 'card') {
      this.addBotMessage('Please complete your payment of ₹' + this.bookingAmount + ' to confirm booking.');
      this.showPayment = true;
    } else {
      // Cash payment - proceed directly to booking
      this.submitBooking();
    }
  }

  onPaymentSuccess(paymentData: any): void {
    this.showPayment = false;
    this.addBotMessage('💳 Payment successful! Now confirming your booking...');
    // After payment success, create the booking
    this.submitBooking(true);
  }

  onPaymentClose(): void {
    this.showPayment = false;
    this.addBotMessage('⚠️ Payment pending. Please complete payment to confirm your booking.');
  }

  private submitBooking(paymentDone: boolean = false): void {
    this.isTyping = true;
    const finalData = this.chatState.data as BookingRequest;

    this.bookingService.createBooking(finalData).subscribe({
      next: (response) => {
        this.currentBookingId = response.id;
        this.isBookingComplete = true;
        
        if (paymentDone || finalData.paymentMethod.toLowerCase() === 'cash') {
          // Booking confirmed
          const msg = paymentDone 
            ? `✅ Booking confirmed for ${finalData.vehicleNumber}! Payment received.`
            : `✅ Booking confirmed for ${finalData.vehicleNumber}! Pay cash to the technician.`;
          this.addBotMessage(msg, undefined, undefined, true);
          setTimeout(() => this.router.navigate(['/service-list']), 3000);
        }
      },
      error: () => {
        this.isTyping = false;
        this.addBotMessage('❌ Something went wrong. Please try again.');
      }
    });
  }

  resetChat(): void {
    this.messages = [];
    this.chatState = { step: 0, data: {} };
    this.isBookingComplete = false;
    this.showPayment = false;
    this.currentBookingId = null;
    this.startConversation();
  }

  closeChat(): void { this.chatVisible = false; }
  openChat(): void {
    this.chatVisible = true;
    if (this.messages.length === 0) this.startConversation();
  }
}
