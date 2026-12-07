import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { InquiryService } from '../../core/services/inquiry.service';

@Component({
  selector: 'app-inquiries',
  imports: [DatePipe, RouterLink],
  template: `
    <div class="container page-shell">
      <div class="head-row">
        <div>
          <h1>Property Inquiries</h1>
          <p class="muted">Messages from prospective tenants interested in your listings.</p>
        </div>
        @if (filterPropertyId()) {
          <a routerLink="/inquiries" class="btn">Show All Inquiries</a>
        }
      </div>

      @if (visibleInquiries().length > 0) {
        <div class="inq-list">
          @for (inq of visibleInquiries(); track inq.id) {
            <article class="card inq-card">
              <div class="inq-top">
                <div>
                  <a class="prop-link" [routerLink]="['/listings', inq.propertyId]">
                    {{ inq.propertyTitle }}
                  </a>
                  <p class="sender">
                    <strong>{{ inq.name }}</strong> &bull; {{ inq.email }} &bull; {{ inq.phone }}
                  </p>
                </div>
                <small class="muted">{{ inq.createdAt | date: 'medium' }}</small>
              </div>
              <p class="inq-msg">{{ inq.message }}</p>
            </article>
          }
        </div>
      } @else {
        <div class="empty-state">
          <h2>No inquiries yet</h2>
          <p>When tenants submit an inquiry on your listings, it will appear here.</p>
          <a routerLink="/my-listings" class="btn btn-primary">Go to My Listings</a>
        </div>
      }
    </div>
  `,
  styles: `
    .head-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
      margin-bottom: 1.5rem;
      flex-wrap: wrap;
    }
    .muted {
      margin: 0;
      color: var(--text-muted);
    }
    .inq-list {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }
    .inq-card {
      padding: 1.25rem;
    }
    .inq-top {
      display: flex;
      justify-content: space-between;
      gap: 1rem;
      flex-wrap: wrap;
      margin-bottom: 0.65rem;
    }
    .prop-link {
      font-weight: 700;
      font-size: 1.02rem;
    }
    .sender {
      margin: 0.25rem 0 0;
      font-size: 0.88rem;
      color: var(--text-muted);
    }
    .inq-msg {
      margin: 0;
      padding: 0.75rem;
      background: var(--surface-muted);
      border-radius: var(--radius-sm);
    }
  `,
})
export class Inquiries implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly inquiryService = inject(InquiryService);
  private readonly route = inject(ActivatedRoute);

  protected readonly filterPropertyId = signal('');

  protected readonly visibleInquiries = computed(() => {
    const userId = this.auth.currentUser()?.id;
    if (!userId) return [];
    const filterId = this.filterPropertyId();
    return this.inquiryService
      .inquiries()
      .filter((i) => i.landlordId === userId && (!filterId || i.propertyId === filterId));
  });

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      this.filterPropertyId.set(params.get('propertyId') ?? '');
    });
  }
}
