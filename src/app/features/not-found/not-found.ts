import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <div class="container page-shell">
      <div class="empty-state">
        <h1>404 — Page Not Found</h1>
        <p>The page you requested does not exist on RentHub.</p>
        <a routerLink="/" class="btn btn-primary">Return Home</a>
      </div>
    </div>
  `,
})
export class NotFound {}
