import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule, NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { CommentService } from '../../core/services/comment.service';
import { FavouriteService } from '../../core/services/favourite.service';
import { InquiryService } from '../../core/services/inquiry.service';
import { PropertyService } from '../../core/services/property.service';
import { ToastService } from '../../core/services/toast.service';
import { PropImg } from '../../shared/components/prop-img/prop-img';

@Component({
  selector: 'app-property-detail',
  imports: [
    CurrencyPipe,
    DatePipe,
    FormsModule,
    ReactiveFormsModule,
    RouterLink,
    PropImg,
  ],
  templateUrl: './property-detail.html',
  styleUrl: './property-detail.scss',
})
export class PropertyDetail implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb = inject(NonNullableFormBuilder);
  protected readonly auth = inject(AuthService);
  private readonly propertyService = inject(PropertyService);
  protected readonly favService = inject(FavouriteService);
  private readonly commentService = inject(CommentService);
  private readonly inquiryService = inject(InquiryService);
  private readonly toast = inject(ToastService);

  protected readonly propertyId = signal('');
  protected readonly activeImageIndex = signal(0);

  protected readonly property = computed(() =>
    this.propertyService.properties().find((p) => p.id === this.propertyId()),
  );

  protected readonly isOwner = computed(() => {
    const prop = this.property();
    const user = this.auth.currentUser();
    return Boolean(prop && user && prop.landlordId === user.id);
  });

  protected readonly topComments = computed(() =>
    this.commentService
      .comments()
      .filter((c) => c.propertyId === this.propertyId() && !c.parentId),
  );

  protected readonly repliesByParent = computed(() => {
    const map = new Map<string, ReturnType<CommentService['comments']>>();
    for (const c of this.commentService.comments()) {
      if (c.propertyId === this.propertyId() && c.parentId) {
        const arr = map.get(c.parentId) ?? [];
        map.set(c.parentId, [...arr, c]);
      }
    }
    return map;
  });

  protected readonly newComment = signal('');
  protected readonly replyingToId = signal<string | null>(null);
  protected readonly replyText = signal('');
  protected readonly editingCommentId = signal<string | null>(null);
  protected readonly editText = signal('');
  protected readonly inquirySent = signal(false);

  protected readonly inquiryForm = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.pattern(/^[+]?[\d\s\-().]{7,20}$/)]],
    message: ['', [Validators.required, Validators.minLength(10)]],
  });

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      this.propertyId.set(params.get('id') ?? '');
      this.activeImageIndex.set(0);
    });

    const user = this.auth.currentUser();
    if (user) {
      this.inquiryForm.patchValue({
        name: user.name,
        email: user.email,
        phone: user.phone ?? '',
      });
    }
  }

  protected toggleFavourite(): void {
    const prop = this.property();
    if (!prop) return;
    const added = this.favService.toggle(prop.id);
    this.toast.show(added ? 'Added to Favourites.' : 'Removed from Favourites.', 'info');
  }

  protected deleteListing(): void {
    const prop = this.property();
    const user = this.auth.currentUser();
    if (!prop || !user) return;
    if (!confirm('Are you sure you want to delete this listing?')) return;

    if (this.propertyService.delete(prop.id, user.id)) {
      this.toast.show('Listing deleted.', 'info');
      void this.router.navigate(['/my-listings']);
    }
  }

  protected sendInquiry(): void {
    if (this.inquiryForm.invalid) {
      this.inquiryForm.markAllAsTouched();
      return;
    }
    const prop = this.property();
    if (!prop) return;

    const raw = this.inquiryForm.getRawValue();
    this.inquiryService.send({
      propertyId: prop.id,
      propertyTitle: prop.title,
      landlordId: prop.landlordId,
      tenantId: this.auth.currentUser()?.id,
      name: raw.name.trim(),
      email: raw.email.trim(),
      phone: raw.phone.trim(),
      message: raw.message.trim(),
    });
    this.inquirySent.set(true);
    this.inquiryForm.controls.message.reset('');
    this.toast.show('Inquiry sent to the landlord!');
  }

  protected submitComment(): void {
    const user = this.auth.currentUser();
    const text = this.newComment().trim();
    if (!user || !text) return;
    this.commentService.add(this.propertyId(), text, user, null);
    this.newComment.set('');
    this.toast.show('Comment posted.');
  }

  protected startReply(commentId: string): void {
    this.replyingToId.set(commentId);
    this.replyText.set('');
  }

  protected submitReply(parentId: string): void {
    const user = this.auth.currentUser();
    const text = this.replyText().trim();
    if (!user || !text) return;
    this.commentService.add(this.propertyId(), text, user, parentId);
    this.replyingToId.set(null);
    this.replyText.set('');
    this.toast.show('Reply posted.');
  }

  protected startEdit(commentId: string, currentText: string): void {
    this.editingCommentId.set(commentId);
    this.editText.set(currentText);
  }

  protected saveEdit(commentId: string): void {
    const user = this.auth.currentUser();
    const text = this.editText().trim();
    if (!user || !text) return;
    if (this.commentService.edit(commentId, text, user.id)) {
      this.editingCommentId.set(null);
      this.toast.show('Comment updated.');
    }
  }

  protected deleteComment(commentId: string): void {
    const user = this.auth.currentUser();
    if (!user) return;
    if (this.commentService.delete(commentId, user.id)) {
      this.toast.show('Comment deleted.', 'info');
    }
  }
}
