import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Property } from '../../../core/models/property.model';
import { PropertyCard } from './property-card';

const MOCK_PROPERTY: Property = {
  id: 'test-1',
  propertyType: 'Apartment',
  buildingName: 'Test Plaza',
  isShared: false,
  streetAddress: '100 Main St',
  city: 'Seattle',
  state: 'WA',
  pincode: '98101',
  squareFeet: 900,
  bedrooms: 2,
  bathrooms: 1,
  leaseType: 'Long term (6+ months)',
  expectedRent: 1850,
  negotiable: true,
  priceMode: 'Per Month',
  furnished: true,
  amenities: ['Gym/Fitness Center', 'Elevator'],
  title: 'Modern 2BHK in Test Plaza',
  description: 'A bright two-bedroom apartment with balcony.',
  contactName: 'Test Owner',
  contactEmail: 'owner@test.demo',
  contactPhone: '555-123-4567',
  images: ['https://example.com/apt.jpg'],
  landlordId: 'landlord-1',
  createdAt: '2026-12-01T10:00:00.000Z',
};

describe('PropertyCard', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PropertyCard],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should render property title, description, location, and rent', async () => {
    const fixture = TestBed.createComponent(PropertyCard);
    fixture.componentRef.setInput('property', MOCK_PROPERTY);
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Modern 2BHK in Test Plaza');
    expect(el.textContent).toContain('Seattle, WA');
    expect(el.textContent).toContain('$1,850');
    expect(el.textContent).toContain('A bright two-bedroom apartment');
  });

  it('should emit toggleFavourite when the favourite button is clicked', async () => {
    const fixture = TestBed.createComponent(PropertyCard);
    fixture.componentRef.setInput('property', MOCK_PROPERTY);
    fixture.componentRef.setInput('isFavourite', false);
    await fixture.whenStable();

    const emitted: string[] = [];
    fixture.componentInstance.toggleFavourite.subscribe((id) => emitted.push(id));

    const favBtn = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    favBtn.click();
    await fixture.whenStable();

    expect(emitted).toEqual(['test-1']);
  });
});
