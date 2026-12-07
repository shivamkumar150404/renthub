export type PropertyType =
  | 'Apartment'
  | 'Condo'
  | 'Studio'
  | 'Independent House'
  | 'Townhouse'
  | 'Villa';

export type LeaseType = 'Long term (6+ months)' | 'Short term' | 'Both';
export type PriceMode = 'Per Month' | 'Utilities included in rent';

export const PROPERTY_TYPES: readonly PropertyType[] = [
  'Apartment',
  'Condo',
  'Studio',
  'Independent House',
  'Townhouse',
  'Villa',
];

export const LEASE_TYPES: readonly LeaseType[] = [
  'Long term (6+ months)',
  'Short term',
  'Both',
];

export const AMENITY_COLUMNS: readonly (readonly string[])[] = [
  ['Gym/Fitness Center', 'Swimming Pool', 'Car Park', 'Visitors Parking'],
  ['Power Backup', 'Garbage Disposal', 'Private Lawn', 'Water Heater'],
  ['Plant Security System', 'Laundry Service', 'Elevator', 'Club House'],
];

export const ALL_AMENITIES: readonly string[] = AMENITY_COLUMNS.flat();

export interface Property {
  id: string;
  propertyType: PropertyType;
  buildingName: string;
  isShared: boolean;
  streetAddress: string;
  city: string;
  state: string;
  pincode: string;
  squareFeet: number;
  bedrooms: number;
  bathrooms: number;
  leaseType: LeaseType;
  expectedRent: number;
  negotiable: boolean;
  priceMode: PriceMode;
  furnished: boolean;
  vegetarianPreference?: 'Any' | 'Vegetarian Only';
  amenities: string[];
  title: string;
  description: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  images: string[];
  landlordId: string;
  featured?: boolean;
  createdAt: string;
}

export type PropertyDraft = Omit<Property, 'id' | 'landlordId' | 'createdAt'> & {
  editingId?: string;
};
