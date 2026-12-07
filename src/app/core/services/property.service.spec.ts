import { TestBed } from '@angular/core/testing';
import { PropertyService } from './property.service';

describe('PropertyService', () => {
  let service: PropertyService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(PropertyService);
  });

  it('should seed initial sample properties', () => {
    expect(service.properties().length).toBeGreaterThanOrEqual(8);
  });

  it('should create, retrieve, update, and delete a property for its owner', () => {
    const created = service.create(
      {
        propertyType: 'Condo',
        buildingName: 'Harbor View',
        isShared: false,
        streetAddress: '50 Bay St',
        city: 'Austin',
        state: 'TX',
        pincode: '78701',
        squareFeet: 1100,
        bedrooms: 2,
        bathrooms: 2,
        leaseType: 'Long term (6+ months)',
        expectedRent: 2200,
        negotiable: false,
        priceMode: 'Per Month',
        furnished: true,
        amenities: ['Car Park'],
        title: 'Harbor View 2BHK',
        description: 'Spacious waterfront condo unit available immediately.',
        contactName: 'Owner',
        contactEmail: 'owner@renthub.demo',
        contactPhone: '555-000-1111',
        images: ['https://example.com/condo.jpg'],
      },
      'owner-1',
    );

    expect(service.getById(created.id)?.title).toBe('Harbor View 2BHK');

    // Non-owner cannot update
    expect(service.update(created.id, { expectedRent: 1999 }, 'other-user')).toBeNull();

    // Owner can update
    const updated = service.update(created.id, { expectedRent: 2400 }, 'owner-1');
    expect(updated?.expectedRent).toBe(2400);

    // Non-owner cannot delete
    expect(service.delete(created.id, 'other-user')).toBe(false);

    // Owner can delete
    expect(service.delete(created.id, 'owner-1')).toBe(true);
    expect(service.getById(created.id)).toBeUndefined();
  });
});
