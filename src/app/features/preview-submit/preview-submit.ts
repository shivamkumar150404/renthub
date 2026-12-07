import { Component, inject, OnInit } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { PropertyService } from '../../core/services/property.service';
import { ToastService } from '../../core/services/toast.service';
import { PropImg } from '../../shared/components/prop-img/prop-img';

@Component({
  selector: 'app-preview-submit',
  imports: [CurrencyPipe, PropImg],
  templateUrl: './preview-submit.html',
  styleUrl: './preview-submit.scss',
})
export class PreviewSubmit implements OnInit {
  protected readonly propertyService = inject(PropertyService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  ngOnInit(): void {
    if (!this.propertyService.draft()) {
      void this.router.navigate(['/create-listing']);
    }
  }

  protected backToForm(): void {
    const draft = this.propertyService.draft();
    if (draft?.editingId) {
      void this.router.navigate(['/edit-listing', draft.editingId]);
      return;
    }
    void this.router.navigate(['/create-listing']);
  }

  protected confirmPublish(): void {
    const draft = this.propertyService.draft();
    const user = this.auth.currentUser();
    if (!draft || !user) return;

    const { editingId, ...payload } = draft;
    if (editingId) {
      const updated = this.propertyService.update(editingId, payload, user.id);
      if (updated) {
        this.propertyService.clearDraft();
        this.toast.show('Listing updated and published!');
        void this.router.navigate(['/listings', updated.id]);
      }
      return;
    }

    const created = this.propertyService.create(payload, user.id);
    this.propertyService.clearDraft();
    this.toast.show('Property published successfully!');
    void this.router.navigate(['/listings', created.id]);
  }
}
