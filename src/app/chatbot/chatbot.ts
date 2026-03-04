import { Component, OnInit, ElementRef, ViewChild, NgZone, ChangeDetectorRef } from '@angular/core';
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

// Assuming these exist in your project
import { BookingService } from '../services/booking.service';
import { BookingRequest } from '../models/booking.model';
import { LineBreakToBrPipe } from '../pipes/line-break-to-br.pipe';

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
    MatButtonModule, MatCardModule, MatIconModule, MatSnackBarModule, LineBreakToBrPipe
  ],
  templateUrl: './chatbot.html',
  styleUrls: ['./chatbot.css']
})
export class ChatbotComponent implements OnInit {
  @ViewChild('chatContainer') private chatContainer!: ElementRef;
  
  chatForm: FormGroup;
  messages: Message[] = [];
  isTyping = false;
  chatVisible = true;
  isBookingComplete = false;
  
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
    private ngZone: NgZone,
    private cdr: ChangeDetectorRef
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
    this.cdr.detectChanges(); // Show typing indicator

    setTimeout(() => {
      // Create NEW array reference for Angular Change Detection
      this.messages = [...this.messages, {
        text,
        isBot: true,
        timestamp: new Date(),
        options,
        serviceOptions,
        showSuccess
      }];
      this.isTyping = false;
      this.cdr.detectChanges(); // Render message
      this.scrollToBottom();
    }, 600);
  }

  private addUserMessage(text: string): void {
    this.messages = [...this.messages, {
      text,
      isBot: false,
      timestamp: new Date()
    }];
    this.cdr.detectChanges();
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
        case 0: // Vehicle Number
          this.chatState.data.vehicleNumber = message.toUpperCase();
          this.chatState.step = 1;
          this.addBotMessage('Great! What type of vehicle do you have?', this.vehicleTypes);
          break;

        case 1: // Vehicle Type
          const vType = this.vehicleTypes.find(v => v.toLowerCase() === message.toLowerCase());
          if (vType) {
            this.chatState.data.vehicleType = vType;
            this.chatState.step = 2;
            this.addBotMessage('Perfect! What service do you need?', undefined, this.serviceTypes);
          } else {
            this.addBotMessage('Please select a valid vehicle type.', this.vehicleTypes);
          }
          break;

        case 2: // Service Type (Already handled via onServiceClick, logic just moves step)
          this.chatState.step = 3;
          this.addBotMessage('When would you like the service? (YYYY-MM-DD)');
          break;

        case 3: // Date
          this.chatState.data.preferredDate = message;
          this.chatState.step = 4;
          this.addBotMessage('What time works best? (e.g., 10:00 AM)');
          break;

        case 4: // Time
          this.chatState.data.preferredTime = message;
          this.chatState.step = 5;
          this.addBotMessage('How would you like to pay?', this.paymentMethods);
          break;

        case 5: // Payment
          const pMethod = this.paymentMethods.find(p => p.toLowerCase() === message.toLowerCase());
          if (pMethod) {
            this.chatState.data.paymentMethod = pMethod;
            this.chatState.step = 6;
            this.addBotMessage('📍 Almost done! Please share your location.');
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
          this.submitBooking();
        },
        err => {
          this.addBotMessage('Location access denied. Using default location.');
          this.chatState.data.latitude = "19.0760";
          this.chatState.data.longitude = "72.8777";
          this.submitBooking();
        }
      );
    }
  }

  private submitBooking(): void {
    this.isTyping = true;
    const finalData = this.chatState.data as BookingRequest;
    
    this.bookingService.createBooking(finalData).subscribe({
      next: () => {
        this.isBookingComplete = true;
        this.addBotMessage(`✅ Booking Confirmed for ${finalData.vehicleNumber}! Redirecting...`, undefined, undefined, true);
        setTimeout(() => this.router.navigate(['/service-list']), 3000);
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
    this.startConversation();
  }

  closeChat(): void { this.chatVisible = false; }
  openChat(): void { this.chatVisible = true; }
}