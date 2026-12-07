import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FavouriteService } from '../../core/services/favourite.service';
import { PropertyService } from '../../core/services/property.service';
import { ToastService } from '../../core/services/toast.service';
import { PropertyCard } from '../../shared/components/property-card/property-card';

@Component({
  selector: 'app-favourites',
  imports: [RouterLink, PropertyCard],
  template: `
    <div class="container page-shell">
      <div class="section-head">
        <h1>Saved Favourites</h1>
        <p class="muted">{{ favouriteProperties().length }} saved properties</p>
      </div>

      @if (favouriteProperties().length > 0) {
        <div class="fav-grid">
          @for (prop of favouriteProperties(); track prop.id) {
            <app-property-card
              [property]="prop"
              [isFavourite]="true"
              (toggleFavourite)="removeFavourite($event)"
            />
          }
        </div>
      } @else {
        <div class="empty-state">
          <h2>No favourites yet</h2>
          <p>Mark apartments you like on the Home page to compare them here.</p>
          <a routerLink="/" class="btn btn-primary">Explore Listings</a>
        </div>
      }
    </div>
  `,
  styles: `
    .section-head {
      margin-bottom: 1.5rem;
    }
    .muted {
      margin: 0;
      color: var(--text-muted);
    }
    .fav-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 1.25rem;
    }
    @media (max-width: 960px) {
      .fav-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }
    @media (max-width: 640px) {
      .fav-grid {
        grid-template-columns: 1fr;
      }
    }
  `,
})
export class Favourites {
  private readonly propertyService = inject(PropertyService);
  private readonly favService = inject(FavouriteService);
  private readonly toast = inject(ToastService);

  protected readonly favouriteProperties = computed(() => {
    const ids = this.favService.favouriteIds();
    return this.propertyService.properties().filter((p) => ids.includes(p.id));
  });

  protected removeFavourite(propertyId: string): void {
    this.favService.toggle(propertyId);
    this.toast.show('Removed from Favourites.', 'info');
  }
}
