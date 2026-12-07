import { Component, effect, inject, input, signal } from '@angular/core';
import { StorageService } from '../../../core/services/storage.service';

const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1000&q=80';

@Component({
  selector: 'app-prop-img',
  template: `<img [src]="resolvedSrc()" [alt]="alt()" (error)="onError()" />`,
  styles: `
    :host {
      display: block;
      width: 100%;
      height: 100%;
    }
    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
  `,
})
export class PropImg {
  private readonly storage = inject(StorageService);

  readonly src = input<string>('');
  readonly alt = input<string>('Property photo');
  protected readonly resolvedSrc = signal<string>(FALLBACK_IMG);

  constructor() {
    effect(() => {
      const raw = this.src();
      if (!raw) {
        this.resolvedSrc.set(FALLBACK_IMG);
        return;
      }
      if (!this.storage.isIdbUrl(raw)) {
        this.resolvedSrc.set(raw);
        return;
      }
      void this.storage.resolveImageUrl(raw).then((url) => {
        this.resolvedSrc.set(url || FALLBACK_IMG);
      });
    });
  }

  protected onError(): void {
    this.resolvedSrc.set(FALLBACK_IMG);
  }
}
