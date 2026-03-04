import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavHeaderComponent } from './nav-header/nav-header';
import { ChatbotComponent } from './chatbot/chatbot';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NavHeaderComponent, ChatbotComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('tyre-service-ui');
}
