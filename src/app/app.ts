import { Component, signal } from '@angular/core';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { NavHeaderComponent } from './nav-header/nav-header';
import { ChatbotComponent } from './chatbot/chatbot';
import { CommonModule } from '@angular/common';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NavHeaderComponent, ChatbotComponent, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('tyre-service-ui');
  showChatbot = true;

  constructor(private router: Router) {
    // Hide chatbot on login and signup pages
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        this.showChatbot = !['/login', '/signup', ''].includes(event.urlAfterRedirects);
      });
  }
}
