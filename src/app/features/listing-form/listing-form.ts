import { Component, inject, OnInit, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  AMENITY_COLUMNS,
  LEASE_TYPES,
  LeaseType,
  PROPERTY_TYPES,
  PriceMode,
  PropertyDraft,
  PropertyType,
} from '../../core/models/property.model';
import { AuthService } from '../../core/services/auth.service';
import { PropertyService } from '../../core/services/property.service';
import { StorageService } from '../../core/services/storage.service';
import { ToastService } from '../../core/services/toast.service';
import { PropImg } from '../../shared/components/prop-img/prop-img';

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

@Component({
  selector: 'app-listing-form',
  imports: [ReactiveFormsModule, PropImg],
  templateUrl: './listing-form.html',
  styleUrl: './listing-form.scss',
})
export class ListingForm implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly propertyService = inject(PropertyService);
  private readonly storage = inject(StorageService);
  private readonly toast = inject(ToastService);

  protected readonly propertyTypes = PROPERTY_TYPES;
  protected readonly leaseTypes = LEASE_TYPES;
  protected readonly amenityColumns = AMENITY_COLUMNS;

  protected readonly editingId = signal<string | null>(null);
  protected readonly selectedAmenities = signal<string[]>([]);
  protected readonly images = signal<string[]>([]);
  protected readonly imageError = signal('');
  protected readonly uploading = signal(false);

  protected readonly form = this.fb.group({
    propertyType: ['' as PropertyType | '', [Validators.required]],
    buildingName: ['', [Validators.required, Validators.minLength(2)]],
    isShared: [false, [Validators.required]],
    streetAddress: ['', [Validators.required, Validators.minLength(4)]],
    city: ['', [Validators.required]],
    state: ['', [Validators.required]],
    pincode: ['', [Validators.required, Validators.pattern(/^[A-Za-z0-9\-\s]{4,10}$/)]],
    squareFeet: [0, [Validators.required, Validators.min(50)]],
    bedrooms: [1, [Validators.required, Validators.min(1), Validators.max(20)]],
    bathrooms: [1, [Validators.required, Validators.min(1), Validators.max(20)]],
    leaseType: ['' as LeaseType | '', [Validators.required]],
    expectedRent: [0, [Validators.required, Validators.min(1)]],
    negotiable: [false],
    priceMode: ['Per Month' as PriceMode, [Validators.required]],
    furnished: [true, [Validators.required]],
    vegetarianPreference: ['Any' as 'Any' | 'Vegetarian Only'],
    title: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(120)]],
    description: ['', [Validators.required, Validators.minLength(20), Validators.maxLength(1400)]],
    contactName: ['', [Validators.required, Validators.minLength(2)]],
    contactEmail: ['', [Validators.required, Validators.email]],
    contactPhone: ['', [Validators.required, Validators.pattern(/^[+]?[\d\s\-().]{7,20}$/)]],
  });

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    const draft = this.propertyService.draft();
    const user = this.auth.currentUser();

    if (id) {
      const existing = this.propertyService.getById(id);
      if (!existing || existing.landlordId !== user?.id) {
        this.toast.show('Listing not found or unauthorized.', 'error');
        void this.router.navigate(['/my-listings']);
        return;
      }
      this.editingId.set(id);
      if (draft && draft.editingId === id) {
        this.patchFromDraft(draft);
      } else {
        this.patchFromDraft(existing);
      }
      return;
    }

    if (draft && !draft.editingId) {
      this.patchFromDraft(draft);
    } else if (user) {
      this.form.patchValue({
        contactName: user.name,
        contactEmail: user.email,
        contactPhone: user.phone ?? '',
      });
    }
  }

  protected toggleAmenity(amenity: string): void {
    this.selectedAmenities.update((list) =>
      list.includes(amenity) ? list.filter((a) => a !== amenity) : [...list, amenity],
    );
  }

  protected async onFilesSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files ?? []);
    if (files.length === 0) return;

    this.imageError.set('');
    this.uploading.set(true);

    for (const file of files) {
      if (!ALLOWED_TYPES.has(file.type)) {
        this.imageError.set('Only JPG, PNG, and WebP images are allowed.');
        continue;
      }
      if (file.size > MAX_FILE_BYTES) {
        this.imageError.set('Each image must be 5MB or smaller.');
        continue;
      }
      const ref = await this.storage.saveImage(file);
      this.images.update((list) => [...list, ref]);
    }

    this.uploading.set(false);
    input.value = '';
  }

  protected removeImage(index: number): void {
    const target = this.images()[index];
    if (target) {
      void this.storage.deleteImage(target);
    }
    this.images.update((list) => list.filter((_, i) => i !== index));
  }

  protected onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.toast.show('Please fix the highlighted form errors.', 'error');
      return;
    }
    if (this.images().length === 0) {
      this.imageError.set('Please upload at least one property photo.');
      this.toast.show('Please upload at least one property photo.', 'error');
      return;
    }

    const raw = this.form.getRawValue();
    const draft: PropertyDraft = {
      propertyType: raw.propertyType as PropertyType,
      buildingName: raw.buildingName.trim(),
      isShared: raw.isShared,
      streetAddress: raw.streetAddress.trim(),
      city: raw.city.trim(),
      state: raw.state.trim(),
      pincode: raw.pincode.trim(),
      squareFeet: Number(raw.squareFeet),
      bedrooms: Number(raw.bedrooms),
      bathrooms: Number(raw.bathrooms),
      leaseType: raw.leaseType as LeaseType,
      expectedRent: Number(raw.expectedRent),
      negotiable: raw.negotiable,
      priceMode: raw.priceMode,
      furnished: raw.furnished,
      vegetarianPreference: raw.vegetarianPreference,
      amenities: this.selectedAmenities(),
      title: raw.title.trim(),
      description: raw.description.trim(),
      contactName: raw.contactName.trim(),
      contactEmail: raw.contactEmail.trim(),
      contactPhone: raw.contactPhone.trim(),
      images: this.images(),
      editingId: this.editingId() ?? undefined,
    };

    this.propertyService.setDraft(draft);
    void this.router.navigate(['/preview-listing']);
  }

  private patchFromDraft(data: PropertyDraft): void {
    this.form.patchValue({
      propertyType: data.propertyType,
      buildingName: data.buildingName,
      isShared: data.isShared,
      streetAddress: data.streetAddress,
      city: data.city,
      state: data.state,
      pincode: data.pincode,
      squareFeet: data.squareFeet,
      bedrooms: data.bedrooms,
      bathrooms: data.bathrooms,
      leaseType: data.leaseType,
      expectedRent: data.expectedRent,
      negotiable: data.negotiable,
      priceMode: data.priceMode,
      furnished: data.furnished,
      vegetarianPreference: data.vegetarianPreference ?? 'Any',
      title: data.title,
      description: data.description,
      contactName: data.contactName,
      contactEmail: data.contactEmail,
      contactPhone: data.contactPhone,
    });
    this.selectedAmenities.set([...data.amenities]);
    this.images.set([...data.images]);
  }
}
