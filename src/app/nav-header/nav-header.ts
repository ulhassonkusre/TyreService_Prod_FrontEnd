import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-nav-header',
  standalone: true,
  imports: [
    CommonModule,
    MatToolbarModule,
    MatButtonModule,
    RouterLink,
    RouterLinkActive
  ],
  template: `
    <mat-toolbar color="primary" class="nav-header">
      <span class="app-title">Tyre Service</span>
      <span class="spacer"></span>
      <button mat-button routerLink="/booking" routerLinkActive="active-link">
        Book Service
      </button>
      <button mat-button routerLink="/my-bookings" routerLinkActive="active-link">
        My Bookings
      </button>
    </mat-toolbar>
  `,
  styles: [`
    .nav-header {
      display: flex;
      align-items: center;
      padding: 0 16px;
    }
    .app-title {
      font-size: 1.25rem;
      font-weight: 500;
    }
    .spacer {
      flex: 1 1 auto;
    }
    button {
      margin-left: 8px;
    }
    .active-link {
      background-color: rgba(255, 255, 255, 0.2);
      border-radius: 4px;
    }
  `]
})
export class NavHeaderComponent {}
