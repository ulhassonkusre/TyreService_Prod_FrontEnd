import { Routes } from '@angular/router';
import { BookingComponent } from './booking/booking';
import { ServiceListComponent } from './service-list/service-list';
import { ChatbotComponent } from './chatbot/chatbot';

export const routes: Routes = [
  { path: '', redirectTo: 'booking', pathMatch: 'full' },
  { path: 'booking', component: BookingComponent },
  { path: 'my-bookings', component: ServiceListComponent },
  { path: 'chat', component: ChatbotComponent }
];