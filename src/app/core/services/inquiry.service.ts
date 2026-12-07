import { Injectable, inject, signal } from '@angular/core';
import { PropertyInquiry } from '../models/inquiry.model';
import { StorageService } from './storage.service';

const INQUIRIES_KEY = 'renthub_inquiries';

const SEED_INQUIRIES: PropertyInquiry[] = [
  {
    id: 'inq-1',
    propertyId: 'prop-1',
    propertyTitle: 'Sunlit 2BHK Corner Apartment at Skyline Residences',
    landlordId: 'user-landlord-1',
    tenantId: 'user-tenant-1',
    name: 'Priya Sharma',
    email: 'tenant@renthub.demo',
    phone: '+1 (555) 876-5432',
    message: 'Hi Aarav, I would love to schedule a tour this Saturday morning if available.',
    createdAt: '2026-11-30T09:45:00.000Z',
  },
];

@Injectable({ providedIn: 'root' })
export class InquiryService {
  private readonly storage = inject(StorageService);
  private readonly _inquiries = signal<PropertyInquiry[]>(this.loadInquiries());
  readonly inquiries = this._inquiries.asReadonly();

  send(payload: Omit<PropertyInquiry, 'id' | 'createdAt'>): PropertyInquiry {
    const inquiry: PropertyInquiry = {
      ...payload,
      id: crypto.randomUUID ? crypto.randomUUID() : `inq-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    this._inquiries.update((list) => [inquiry, ...list]);
    this.storage.setJson(INQUIRIES_KEY, this._inquiries());
    return inquiry;
  }

  getForLandlord(landlordId: string): PropertyInquiry[] {
    return this._inquiries().filter((i) => i.landlordId === landlordId);
  }

  getForProperty(propertyId: string): PropertyInquiry[] {
    return this._inquiries().filter((i) => i.propertyId === propertyId);
  }

  private loadInquiries(): PropertyInquiry[] {
    const saved = this.storage.getJson<PropertyInquiry[]>(INQUIRIES_KEY, []);
    if (Array.isArray(saved) && saved.length > 0) return saved;
    this.storage.setJson(INQUIRIES_KEY, SEED_INQUIRIES);
    return [...SEED_INQUIRIES];
  }
}
