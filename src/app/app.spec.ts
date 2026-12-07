import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { App } from './app';
import { appConfig } from './app.config';
import { routes } from './app.routes';

describe('App & Application Configuration', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [...appConfig.providers],
    }).compileComponents();
  });

  it('should create the root app component with appConfig providers', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should configure Router with all application routes', () => {
    const router = TestBed.inject(Router);
    expect(router).toBeTruthy();
    expect(routes.some((r) => r.path === '')).toBe(true);
    expect(routes.some((r) => r.path === 'login')).toBe(true);
    expect(routes.some((r) => r.path === 'create-listing')).toBe(true);
    expect(routes.some((r) => r.path === 'preview-listing')).toBe(true);
    expect(routes.some((r) => r.path === 'listings/:id')).toBe(true);
    expect(routes.some((r) => r.path === '**')).toBe(true);
  });

  it('should render the RentHub navbar brand', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.brand')?.textContent).toContain('RentHub');
  });
});
