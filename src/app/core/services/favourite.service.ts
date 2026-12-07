import { Injectable, computed, inject, signal } from '@angular/core';
import { AuthService } from './auth.service';
import { StorageService } from './storage.service';

const FAV_PREFIX = 'renthub_favourites_';

@Injectable({ providedIn: 'root' })
export class FavouriteService {
  private readonly storage = inject(StorageService);
  private readonly auth = inject(AuthService);

  private readonly version = signal(0);

  readonly favouriteIds = computed<string[]>(() => {
    this.version();
    return this.storage.getJson<string[]>(this.storageKey(), []);
  });

  isFavourite(propertyId: string): boolean {
    return this.favouriteIds().includes(propertyId);
  }

  toggle(propertyId: string): boolean {
    const key = this.storageKey();
    const current = this.storage.getJson<string[]>(key, []);
    const exists = current.includes(propertyId);
    const next = exists ? current.filter((id) => id !== propertyId) : [...current, propertyId];
    this.storage.setJson(key, next);
    this.version.update((v) => v + 1);
    return !exists;
  }

  private storageKey(): string {
    return `${FAV_PREFIX}${this.auth.currentUser()?.id ?? 'guest'}`;
  }
}
