import { Component, inject } from '@angular/core';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast-container',
  template: `
    <div class="toast-stack" aria-live="polite">
      @for (toast of toastService.toasts(); track toast.id) {
        <div class="toast" [class]="'toast toast-' + toast.type">
          <span>{{ toast.text }}</span>
          <button type="button" aria-label="Dismiss" (click)="toastService.dismiss(toast.id)">
            &times;
          </button>
        </div>
      }
    </div>
  `,
  styles: `
    .toast-stack {
      position: fixed;
      right: 1.25rem;
      bottom: 1.25rem;
      z-index: 100;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      max-width: 340px;
    }
    .toast {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      padding: 0.75rem 1rem;
      border-radius: 8px;
      color: #fff;
      font-size: 0.88rem;
      font-weight: 500;
      box-shadow: 0 8px 20px rgba(15, 23, 42, 0.2);
      background: #0f172a;
    }
    .toast-success {
      background: #15803d;
    }
    .toast-error {
      background: #dc2626;
    }
    .toast button {
      background: none;
      border: 0;
      color: #fff;
      font-size: 1.15rem;
      cursor: pointer;
      line-height: 1;
    }
  `,
})
export class ToastContainer {
  protected readonly toastService = inject(ToastService);
}
