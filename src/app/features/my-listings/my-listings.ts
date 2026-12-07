import { Component, computed, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { InquiryService } from '../../core/services/inquiry.service';
import { PropertyService } from '../../core/services/property.service';
import { ToastService } from '../../core/services/toast.service';
import { PropImg } from '../../shared/components/prop-img/prop-img';

@Component({
  selector: 'app-my-listings',
  imports: [CurrencyPipe, RouterLink, PropImg],
  template: `
    <div class="container page-shell">
      <div class="head-row">
        <div>
          <h1>My Listings</h1>
          <p class="muted">Manage properties you have published on RentHub.</p>
        </div>
        <a routerLink="/create-listing" class="btn btn-primary">+ Create New Listing</a>
      </div>

      @if (myProperties().length > 0) {
        <div class="listing-stack">
          @for (prop of myProperties(); track prop.id) {
            <article class="card my-row">
              <div class="row-img">
                <app-prop-img [src]="prop.images[0] ?? ''" [alt]="prop.title" />
              </div>

              <div class="row-info">
                <h3>{{ prop.title }}</h3>
                <p class="muted">{{ prop.streetAddress }}, {{ prop.city }}, {{ prop.state }}</p>
                <p class="rent">{{ prop.expectedRent | currency: 'USD' : 'symbol' : '1.0-0' }}/mo</p>
              </div>

              <div class="row-actions">
                <a class="btn" [routerLink]="['/listings', prop.id]">View Details</a>
                <a class="btn" [routerLink]="['/edit-listing', prop.id]">Edit</a>
                <a class="btn" routerLink="/inquiries" [queryParams]="{ propertyId: prop.id }">
                  Inquiries ({{ inquiryCount(prop.id) }})
                </a>
                <button type="button" class="btn btn-danger" (click)="deleteProperty(prop.id)">
                  Delete
                </button>
              </div>
            </article>
          }
        </div>
      } @else {
        <div class="empty-state">
          <h2>You haven't posted any listings yet</h2>
          <p>Create your first apartment listing to connect with tenants.</p>
          <a routerLink="/create-listing" class="btn btn-primary">Create Listing</a>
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
    .listing-stack {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }
    .my-row {
      display: grid;
      grid-template-columns: 160px 1fr auto;
      gap: 1.25rem;
      align-items: center;
      overflow: hidden;
      padding-right: 1.25rem;
    }
    .row-img {
      height: 120px;
      background: var(--surface-muted);
    }
    .row-info {
      padding: 0.75rem 0;
    }
    .rent {
      margin: 0.35rem 0 0;
      font-weight: 700;
      color: var(--primary);
    }
    .row-actions {
      display: flex;
      gap: 0.5rem;
      flex-wrap: wrap;
    }
    @media (max-width: 820px) {
      .my-row {
        grid-template-columns: 1fr;
        padding: 0 0 1rem;
      }
      .row-img {
        height: 180px;
      }
      .row-info,
      .row-actions {
        padding: 0 1rem;
      }
    }
  `,
})
export class MyListings {
  private readonly auth = inject(AuthService);
  private readonly propertyService = inject(PropertyService);
  private readonly inquiryService = inject(InquiryService);
  private readonly toast = inject(ToastService);

  protected readonly myProperties = computed(() => {
    const id = this.auth.currentUser()?.id;
    return id ? this.propertyService.properties().filter((p) => p.landlordId === id) : [];
  });

  protected inquiryCount(propertyId: string): number {
    return this.inquiryService.inquiries().filter((i) => i.propertyId === propertyId).length;
  }

  protected deleteProperty(id: string): void {
    const userId = this.auth.currentUser()?.id;
    if (!userId) return;
    if (!confirm('Are you sure you want to delete this listing?')) return;

    if (this.propertyService.delete(id, userId)) {
      this.toast.show('Listing deleted.', 'info');
    }
  }
}
