import { Injectable, OnDestroy, Inject, PLATFORM_ID, NgZone } from '@angular/core';
import { HubConnection, HubConnectionBuilder, HubConnectionState } from '@microsoft/signalr';
import { Subject } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';

export interface NewBookingNotification {
  id: number;
  vehicleNumber: string;
  vehicleType: string;
  serviceType: number;
  status: string;
  createdAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class SignalRService implements OnDestroy {
  private hubConnection?: HubConnection;
  private newBookingSubject = new Subject<NewBookingNotification>();
  private userId = 1; // Hardcoded for now, get from auth later
  
  newBooking$ = this.newBookingSubject.asObservable();

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private ngZone: NgZone
  ) {
    if (isPlatformBrowser(this.platformId)) {
      this.initSignalR();
    }
  }

  private initSignalR(): void {
    this.hubConnection = new HubConnectionBuilder()
      .withUrl('http://localhost:5207/trackingHub', {
        withCredentials: false
      })
      .withAutomaticReconnect([0, 2000, 5000, 10000, 30000])
      .build();

    this.setupListeners();
    this.startConnection();
  }

  private setupListeners(): void {
    this.hubConnection?.on('ReceiveNewBooking', (notification: NewBookingNotification) => {
      console.log('New booking received via SignalR:', notification);
      // Run inside Angular zone to trigger change detection
      this.ngZone.run(() => {
        this.newBookingSubject.next(notification);
      });
    });
  }

  private async startConnection(): Promise<void> {
    if (!this.hubConnection) return;

    try {
      await this.hubConnection.start();
      console.log('SignalR connected');
      
      // Join user-specific group
      await this.hubConnection.invoke('JoinUserGroup', this.userId);
      console.log(`Joined user_${this.userId} group`);
    } catch (err) {
      console.error('SignalR connection error:', err);
      setTimeout(() => this.startConnection(), 5000);
    }
  }

  public async stopConnection(): Promise<void> {
    if (!this.hubConnection) return;
    
    try {
      await this.hubConnection.invoke('LeaveUserGroup', this.userId);
      await this.hubConnection.stop();
      console.log('SignalR disconnected');
    } catch (err) {
      console.error('SignalR disconnect error:', err);
    }
  }

  public getConnectionState(): HubConnectionState | undefined {
    return this.hubConnection?.state;
  }

  ngOnDestroy(): void {
    this.stopConnection();
  }
}
