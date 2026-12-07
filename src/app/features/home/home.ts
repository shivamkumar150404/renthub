import { Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  ALL_AMENITIES,
  LEASE_TYPES,
  PROPERTY_TYPES,
} from '../../core/models/property.model';
import { FavouriteService } from '../../core/services/favourite.service';
import { PropertyService } from '../../core/services/property.service';
import { ToastService } from '../../core/services/toast.service';
import { PropImg } from '../../shared/components/prop-img/prop-img';
import { PropertyCard } from '../../shared/components/property-card/property-card';

type SortOption = 'newest' | 'oldest' | 'price-asc' | 'price-desc';

@Component({
  selector: 'app-home',
  imports: [FormsModule, RouterLink, CurrencyPipe, PropImg, PropertyCard],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  private readonly propertyService = inject(PropertyService);
  protected readonly favService = inject(FavouriteService);
  private readonly toast = inject(ToastService);

  protected readonly propertyTypes = PROPERTY_TYPES;
  protected readonly leaseTypes = LEASE_TYPES;
  protected readonly allAmenities = ALL_AMENITIES;

  // Carousel state
  protected readonly featuredIndex = signal(0);
  protected readonly featuredProperties = computed(() => {
    const all = this.propertyService.properties();
    const marked = all.filter((p) => p.featured);
    return marked.length > 0 ? marked : all.slice(0, 4);
  });

  protected readonly activeFeatured = computed(() => {
    const list = this.featuredProperties();
    if (list.length === 0) return null;
    const idx = ((this.featuredIndex() % list.length) + list.length) % list.length;
    return list[idx];
  });

  // Search, filter, sort, pagination signals
  protected readonly searchQuery = signal('');
  protected readonly minRent = signal<number | null>(null);
  protected readonly maxRent = signal<number | null>(null);
  protected readonly selectedType = signal('');
  protected readonly selectedFurnishing = signal('');
  protected readonly selectedLease = signal('');
  protected readonly minBedrooms = signal<number | null>(null);
  protected readonly selectedAmenities = signal<string[]>([]);
  protected readonly showAmenityFilter = signal(false);
  protected readonly sortBy = signal<SortOption>('newest');
  protected readonly currentPage = signal(1);
  protected readonly pageSize = 6;

  protected readonly filteredProperties = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    const min = this.minRent();
    const max = this.maxRent();
    const type = this.selectedType();
    const furn = this.selectedFurnishing();
    const lease = this.selectedLease();
    const beds = this.minBedrooms();
    const amenities = this.selectedAmenities();

    const list = this.propertyService.properties().filter((p) => {
      if (q) {
        const hay = `${p.title} ${p.buildingName} ${p.streetAddress} ${p.city} ${p.state} ${p.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (min !== null && p.expectedRent < min) return false;
      if (max !== null && p.expectedRent > max) return false;
      if (type && p.propertyType !== type) return false;
      if (furn === 'furnished' && !p.furnished) return false;
      if (furn === 'unfurnished' && p.furnished) return false;
      if (lease && p.leaseType !== lease) return false;
      if (beds !== null && p.bedrooms < beds) return false;
      if (amenities.length > 0 && !amenities.every((a) => p.amenities.includes(a))) {
        return false;
      }
      return true;
    });

    const sort = this.sortBy();
    return [...list].sort((a, b) => {
      switch (sort) {
        case 'price-asc':
          return a.expectedRent - b.expectedRent;
        case 'price-desc':
          return b.expectedRent - a.expectedRent;
        case 'oldest':
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case 'newest':
        default:
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });
  });

  protected readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.filteredProperties().length / this.pageSize)),
  );

  protected readonly pages = computed(() =>
    Array.from({ length: this.totalPages() }, (_, i) => i + 1),
  );

  protected readonly paginatedProperties = computed(() => {
    const page = Math.min(this.currentPage(), this.totalPages());
    const start = (page - 1) * this.pageSize;
    return this.filteredProperties().slice(start, start + this.pageSize);
  });

  protected prevFeatured(): void {
    this.featuredIndex.update((i) => i - 1);
  }

  protected nextFeatured(): void {
    this.featuredIndex.update((i) => i + 1);
  }

  protected onToggleFavourite(propertyId: string): void {
    const added = this.favService.toggle(propertyId);
    this.toast.show(added ? 'Added to Favourites.' : 'Removed from Favourites.', 'info');
  }

  protected onFilterChange(): void {
    this.currentPage.set(1);
  }

  protected toggleAmenity(amenity: string): void {
    this.selectedAmenities.update((list) =>
      list.includes(amenity) ? list.filter((a) => a !== amenity) : [...list, amenity],
    );
    this.currentPage.set(1);
  }

  protected clearFilters(): void {
    this.searchQuery.set('');
    this.minRent.set(null);
    this.maxRent.set(null);
    this.selectedType.set('');
    this.selectedFurnishing.set('');
    this.selectedLease.set('');
    this.minBedrooms.set(null);
    this.selectedAmenities.set([]);
    this.sortBy.set('newest');
    this.currentPage.set(1);
  }

  protected goToPage(page: number): void {
    if (page < 1 || page > this.totalPages()) return;
    this.currentPage.set(page);
  }
}
