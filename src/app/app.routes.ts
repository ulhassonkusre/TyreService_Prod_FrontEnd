import { Routes } from '@angular/router';
import { BookingComponent } from './booking/booking';
import { ServiceListComponent } from './service-list/service-list';
import { ChatbotComponent } from './chatbot/chatbot';
import { LoginComponent } from './login/login';
import { SignupComponent } from './signup/signup';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'signup', component: SignupComponent },
  { path: 'booking', component: BookingComponent, canActivate: [authGuard] },
  { path: 'my-bookings', component: ServiceListComponent, canActivate: [authGuard] },
  { path: 'chat', component: ChatbotComponent, canActivate: [authGuard] }
];