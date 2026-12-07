import { Routes } from '@angular/router';
import { authGuard, landlordGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/home/home').then((m) => m.Home),
  },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/auth').then((m) => m.Auth),
  },
  {
    path: 'register',
    loadComponent: () => import('./features/auth/auth').then((m) => m.Auth),
  },
  {
    path: 'profile',
    canActivate: [authGuard],
    loadComponent: () => import('./features/profile/profile').then((m) => m.Profile),
  },
  {
    path: 'listings/:id',
    loadComponent: () =>
      import('./features/property-detail/property-detail').then((m) => m.PropertyDetail),
  },
  {
    path: 'create-listing',
    canActivate: [landlordGuard],
    loadComponent: () => import('./features/listing-form/listing-form').then((m) => m.ListingForm),
  },
  {
    path: 'edit-listing/:id',
    canActivate: [landlordGuard],
    loadComponent: () => import('./features/listing-form/listing-form').then((m) => m.ListingForm),
  },
  {
    path: 'preview-listing',
    canActivate: [landlordGuard],
    loadComponent: () =>
      import('./features/preview-submit/preview-submit').then((m) => m.PreviewSubmit),
  },
  {
    path: 'favourites',
    loadComponent: () => import('./features/favourites/favourites').then((m) => m.Favourites),
  },
  {
    path: 'my-listings',
    canActivate: [landlordGuard],
    loadComponent: () => import('./features/my-listings/my-listings').then((m) => m.MyListings),
  },
  {
    path: 'inquiries',
    canActivate: [landlordGuard],
    loadComponent: () => import('./features/inquiries/inquiries').then((m) => m.Inquiries),
  },
  {
    path: '**',
    loadComponent: () => import('./features/not-found/not-found').then((m) => m.NotFound),
  },
];
