import { Injectable, inject, signal } from '@angular/core';
import { Property, PropertyDraft } from '../models/property.model';
import { StorageService } from './storage.service';

const PROPERTIES_KEY = 'renthub_properties';
const DRAFT_KEY = 'renthub_property_draft';

const SEED_PROPERTIES: Property[] = [
  {
    id: 'prop-1',
    propertyType: 'Apartment',
    buildingName: 'Skyline Residences',
    isShared: false,
    streetAddress: '420 Parkview Avenue, Apt 8B',
    city: 'Seattle',
    state: 'WA',
    pincode: '98101',
    squareFeet: 1180,
    bedrooms: 2,
    bathrooms: 2,
    leaseType: 'Long term (6+ months)',
    expectedRent: 2450,
    negotiable: true,
    priceMode: 'Per Month',
    furnished: true,
    vegetarianPreference: 'Any',
    amenities: ['Gym/Fitness Center', 'Car Park', 'Elevator', 'Power Backup', 'Plant Security System'],
    title: 'Sunlit 2BHK Corner Apartment at Skyline Residences',
    description:
      'Bright corner two-bedroom apartment featuring floor-to-ceiling windows, quartz kitchen countertops, in-unit washer/dryer, and panoramic city views. Steps from transit, parks, and dining.',
    contactName: 'Aarav Mehta',
    contactEmail: 'landlord@renthub.demo',
    contactPhone: '+1 (555) 234-5678',
    images: [
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1000&q=80',
    ],
    landlordId: 'user-landlord-1',
    featured: true,
    createdAt: '2026-11-28T10:00:00.000Z',
  },
  {
    id: 'prop-2',
    propertyType: 'Condo',
    buildingName: 'Emerald Bay Towers',
    isShared: false,
    streetAddress: '185 Harbor Front Drive, Unit 1402',
    city: 'Austin',
    state: 'TX',
    pincode: '78701',
    squareFeet: 1420,
    bedrooms: 3,
    bathrooms: 2,
    leaseType: 'Long term (6+ months)',
    expectedRent: 2900,
    negotiable: false,
    priceMode: 'Utilities included in rent',
    furnished: true,
    vegetarianPreference: 'Any',
    amenities: ['Swimming Pool', 'Gym/Fitness Center', 'Car Park', 'Visitors Parking', 'Club House', 'Elevator'],
    title: 'Waterfront 3BHK Condo with Resort Amenities',
    description:
      'Spacious modern condo overlooking the waterfront promenade. Includes access to heated lap pool, rooftop lounge, concierge security, and two covered parking bays.',
    contactName: 'Aarav Mehta',
    contactEmail: 'landlord@renthub.demo',
    contactPhone: '+1 (555) 234-5678',
    images: [
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80',
    ],
    landlordId: 'user-landlord-1',
    featured: true,
    createdAt: '2026-11-25T14:30:00.000Z',
  },
  {
    id: 'prop-3',
    propertyType: 'Studio',
    buildingName: 'The Lofts on 5th',
    isShared: false,
    streetAddress: '512 West 5th Street, Studio 4C',
    city: 'Denver',
    state: 'CO',
    pincode: '80204',
    squareFeet: 610,
    bedrooms: 1,
    bathrooms: 1,
    leaseType: 'Both',
    expectedRent: 1450,
    negotiable: true,
    priceMode: 'Utilities included in rent',
    furnished: true,
    vegetarianPreference: 'Any',
    amenities: ['Laundry Service', 'Elevator', 'Water Heater', 'Plant Security System'],
    title: 'Minimalist Urban Studio near Downtown Transit',
    description:
      'Thoughtfully designed studio loft with exposed brick accents, high ceilings, smart thermostat, and a compact gourmet kitchenette. Ideal for remote professionals.',
    contactName: 'Maya Lin',
    contactEmail: 'maya.lin@renthub.demo',
    contactPhone: '+1 (555) 391-4420',
    images: [
      'https://images.unsplash.com/photo-1536376072261-38c75010e6c9?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1000&q=80',
    ],
    landlordId: 'user-landlord-2',
    featured: true,
    createdAt: '2026-11-22T09:15:00.000Z',
  },
  {
    id: 'prop-4',
    propertyType: 'Apartment',
    buildingName: 'Oakwood Terrace',
    isShared: true,
    streetAddress: '77 Oakwood Lane, Apt 2A',
    city: 'Chicago',
    state: 'IL',
    pincode: '60611',
    squareFeet: 950,
    bedrooms: 2,
    bathrooms: 1,
    leaseType: 'Short term',
    expectedRent: 1200,
    negotiable: true,
    priceMode: 'Per Month',
    furnished: false,
    vegetarianPreference: 'Vegetarian Only',
    amenities: ['Power Backup', 'Garbage Disposal', 'Water Heater', 'Laundry Service'],
    title: 'Quiet Shared Room in Leafy Oakwood Terrace',
    description:
      'Private bedroom available in a peaceful two-bedroom apartment with shared living room and modular kitchen. Quiet tree-lined street close to university and grocery stores.',
    contactName: 'Aarav Mehta',
    contactEmail: 'landlord@renthub.demo',
    contactPhone: '+1 (555) 234-5678',
    images: [
      'https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1000&q=80',
    ],
    landlordId: 'user-landlord-1',
    createdAt: '2026-11-20T16:45:00.000Z',
  },
  {
    id: 'prop-5',
    propertyType: 'Townhouse',
    buildingName: 'Maple Grove Courtyard',
    isShared: false,
    streetAddress: '234 Maple Grove Way',
    city: 'Raleigh',
    state: 'NC',
    pincode: '27601',
    squareFeet: 1750,
    bedrooms: 3,
    bathrooms: 3,
    leaseType: 'Long term (6+ months)',
    expectedRent: 2650,
    negotiable: false,
    priceMode: 'Per Month',
    furnished: false,
    vegetarianPreference: 'Any',
    amenities: ['Private Lawn', 'Car Park', 'Visitors Parking', 'Garbage Disposal', 'Water Heater'],
    title: 'Spacious 3-Bed Townhouse with Private Lawn',
    description:
      'Two-story brick townhouse featuring a private fenced backyard lawn, attached two-car garage, spacious family room, and granite island kitchen.',
    contactName: 'Daniel Brooks',
    contactEmail: 'daniel.b@renthub.demo',
    contactPhone: '+1 (555) 612-9087',
    images: [
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=80',
    ],
    landlordId: 'user-landlord-3',
    createdAt: '2026-11-18T12:00:00.000Z',
  },
  {
    id: 'prop-6',
    propertyType: 'Apartment',
    buildingName: 'Cedar Heights',
    isShared: false,
    streetAddress: '908 Cedar Street, Apt 604',
    city: 'Boston',
    state: 'MA',
    pincode: '02116',
    squareFeet: 880,
    bedrooms: 1,
    bathrooms: 1,
    leaseType: 'Long term (6+ months)',
    expectedRent: 2150,
    negotiable: true,
    priceMode: 'Per Month',
    furnished: true,
    vegetarianPreference: 'Any',
    amenities: ['Elevator', 'Gym/Fitness Center', 'Plant Security System', 'Water Heater'],
    title: 'Classic 1BHK Residence at Cedar Heights',
    description:
      'Well-maintained one-bedroom unit featuring hardwood floors, walk-in closet, private balcony, and 24/7 building security in the heart of Back Bay.',
    contactName: 'Aarav Mehta',
    contactEmail: 'landlord@renthub.demo',
    contactPhone: '+1 (555) 234-5678',
    images: [
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1000&q=80',
    ],
    landlordId: 'user-landlord-1',
    createdAt: '2026-11-15T08:20:00.000Z',
  },
  {
    id: 'prop-7',
    propertyType: 'Villa',
    buildingName: 'Palm Crest Enclave',
    isShared: false,
    streetAddress: '19 Palm Crest Boulevard',
    city: 'San Diego',
    state: 'CA',
    pincode: '92101',
    squareFeet: 2400,
    bedrooms: 4,
    bathrooms: 3,
    leaseType: 'Long term (6+ months)',
    expectedRent: 4200,
    negotiable: true,
    priceMode: 'Per Month',
    furnished: true,
    vegetarianPreference: 'Any',
    amenities: [
      'Swimming Pool',
      'Private Lawn',
      'Car Park',
      'Visitors Parking',
      'Power Backup',
      'Club House',
    ],
    title: 'Executive 4BHK Villa with Private Garden & Pool Access',
    description:
      'Sun-drenched contemporary villa offering open-concept living, chef-grade kitchen, landscaped patio, and access to gated enclave clubhouse and pool.',
    contactName: 'Maya Lin',
    contactEmail: 'maya.lin@renthub.demo',
    contactPhone: '+1 (555) 391-4420',
    images: [
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80',
    ],
    landlordId: 'user-landlord-2',
    createdAt: '2026-11-12T17:10:00.000Z',
  },
  {
    id: 'prop-8',
    propertyType: 'Independent House',
    buildingName: 'Willow Creek Homes',
    isShared: false,
    streetAddress: '64 Willow Creek Road',
    city: 'Portland',
    state: 'OR',
    pincode: '97205',
    squareFeet: 1580,
    bedrooms: 3,
    bathrooms: 2,
    leaseType: 'Both',
    expectedRent: 2300,
    negotiable: false,
    priceMode: 'Per Month',
    furnished: false,
    vegetarianPreference: 'Any',
    amenities: ['Private Lawn', 'Car Park', 'Garbage Disposal', 'Water Heater'],
    title: 'Charming Independent House with Sunroom',
    description:
      'Standalone craftsman home featuring a bright sunroom, updated bathroom fixtures, driveway parking, and a tranquil backyard garden.',
    contactName: 'Daniel Brooks',
    contactEmail: 'daniel.b@renthub.demo',
    contactPhone: '+1 (555) 612-9087',
    images: [
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80',
    ],
    landlordId: 'user-landlord-3',
    createdAt: '2026-11-08T13:40:00.000Z',
  },
  {
    id: 'prop-9',
    propertyType: 'Condo',
    buildingName: 'Metro Central Plaza',
    isShared: false,
    streetAddress: '310 Market Street, Unit 11D',
    city: 'Seattle',
    state: 'WA',
    pincode: '98104',
    squareFeet: 1020,
    bedrooms: 2,
    bathrooms: 2,
    leaseType: 'Short term',
    expectedRent: 2550,
    negotiable: true,
    priceMode: 'Utilities included in rent',
    furnished: true,
    vegetarianPreference: 'Any',
    amenities: ['Gym/Fitness Center', 'Elevator', 'Laundry Service', 'Plant Security System', 'Power Backup'],
    title: 'Executive Short-Term 2BHK at Metro Central Plaza',
    description:
      'Turnkey furnished condo tailored for corporate stays or relocating families. High-speed fiber internet, weekly linen service, and skyline balcony included.',
    contactName: 'Maya Lin',
    contactEmail: 'maya.lin@renthub.demo',
    contactPhone: '+1 (555) 391-4420',
    images: [
      'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1000&q=80',
    ],
    landlordId: 'user-landlord-2',
    createdAt: '2026-11-03T10:05:00.000Z',
  },
];

@Injectable({ providedIn: 'root' })
export class PropertyService {
  private readonly storage = inject(StorageService);

  private readonly _properties = signal<Property[]>(this.loadProperties());
  readonly properties = this._properties.asReadonly();

  private readonly _draft = signal<PropertyDraft | null>(
    this.storage.getJson<PropertyDraft | null>(DRAFT_KEY, null),
  );
  readonly draft = this._draft.asReadonly();

  getById(id: string): Property | undefined {
    return this._properties().find((p) => p.id === id);
  }

  getByLandlord(landlordId: string): Property[] {
    return this._properties().filter((p) => p.landlordId === landlordId);
  }

  setDraft(draft: PropertyDraft): void {
    this._draft.set(draft);
    this.storage.setJson(DRAFT_KEY, draft);
  }

  clearDraft(): void {
    this._draft.set(null);
    this.storage.remove(DRAFT_KEY);
  }

  create(draft: Omit<PropertyDraft, 'editingId'>, landlordId: string): Property {
    const property: Property = {
      ...draft,
      id: crypto.randomUUID ? crypto.randomUUID() : `prop-${Date.now()}`,
      landlordId,
      createdAt: new Date().toISOString(),
    };
    this._properties.update((list) => [property, ...list]);
    this.storage.setJson(PROPERTIES_KEY, this._properties());
    return property;
  }

  update(id: string, patch: Partial<Property>, userId: string): Property | null {
    const existing = this.getById(id);
    if (!existing || existing.landlordId !== userId) return null;

    const updated: Property = {
      ...existing,
      ...patch,
      id: existing.id,
      landlordId: existing.landlordId,
      createdAt: existing.createdAt,
    };
    this._properties.update((list) => list.map((p) => (p.id === id ? updated : p)));
    this.storage.setJson(PROPERTIES_KEY, this._properties());
    return updated;
  }

  delete(id: string, userId: string): boolean {
    const existing = this.getById(id);
    if (!existing || existing.landlordId !== userId) return false;

    for (const img of existing.images) {
      void this.storage.deleteImage(img);
    }
    this._properties.update((list) => list.filter((p) => p.id !== id));
    this.storage.setJson(PROPERTIES_KEY, this._properties());
    return true;
  }

  private loadProperties(): Property[] {
    const saved = this.storage.getJson<Property[]>(PROPERTIES_KEY, []);
    if (Array.isArray(saved) && saved.length > 0) return saved;
    this.storage.setJson(PROPERTIES_KEY, SEED_PROPERTIES);
    return [...SEED_PROPERTIES];
  }
}
