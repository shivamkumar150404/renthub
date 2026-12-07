import { Injectable, inject, signal } from '@angular/core';
import { PropertyComment } from '../models/comment.model';
import { PublicUser } from '../models/user.model';
import { StorageService } from './storage.service';

const COMMENTS_KEY = 'renthub_comments';

const SEED_COMMENTS: PropertyComment[] = [
  {
    id: 'cmt-1',
    propertyId: 'prop-1',
    userId: 'user-tenant-1',
    userName: 'Priya Sharma',
    userRole: 'tenant',
    content: 'Is covered parking included in the monthly rent or charged separately?',
    parentId: null,
    createdAt: '2026-11-29T10:15:00.000Z',
  },
  {
    id: 'cmt-2',
    propertyId: 'prop-1',
    userId: 'user-landlord-1',
    userName: 'Aarav Mehta',
    userRole: 'landlord',
    content: 'One dedicated underground parking spot is included at no extra cost!',
    parentId: 'cmt-1',
    createdAt: '2026-11-29T11:05:00.000Z',
  },
  {
    id: 'cmt-3',
    propertyId: 'prop-2',
    userId: 'user-tenant-1',
    userName: 'Priya Sharma',
    userRole: 'tenant',
    content: 'What is the earliest move-in date for a 12-month lease?',
    parentId: null,
    createdAt: '2026-11-26T15:20:00.000Z',
  },
];

@Injectable({ providedIn: 'root' })
export class CommentService {
  private readonly storage = inject(StorageService);
  private readonly _comments = signal<PropertyComment[]>(this.loadComments());
  readonly comments = this._comments.asReadonly();

  getForProperty(propertyId: string): PropertyComment[] {
    return this._comments().filter((c) => c.propertyId === propertyId);
  }

  add(propertyId: string, content: string, user: PublicUser, parentId: string | null = null): void {
    const comment: PropertyComment = {
      id: crypto.randomUUID ? crypto.randomUUID() : `cmt-${Date.now()}`,
      propertyId,
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      content: content.trim(),
      parentId,
      createdAt: new Date().toISOString(),
    };
    this._comments.update((list) => [...list, comment]);
    this.storage.setJson(COMMENTS_KEY, this._comments());
  }

  edit(commentId: string, content: string, userId: string): boolean {
    const target = this._comments().find((c) => c.id === commentId);
    if (!target || target.userId !== userId) return false;
    this._comments.update((list) =>
      list.map((c) =>
        c.id === commentId
          ? { ...c, content: content.trim(), updatedAt: new Date().toISOString() }
          : c,
      ),
    );
    this.storage.setJson(COMMENTS_KEY, this._comments());
    return true;
  }

  delete(commentId: string, userId: string): boolean {
    const target = this._comments().find((c) => c.id === commentId);
    if (!target || target.userId !== userId) return false;
    this._comments.update((list) =>
      list.filter((c) => c.id !== commentId && c.parentId !== commentId),
    );
    this.storage.setJson(COMMENTS_KEY, this._comments());
    return true;
  }

  private loadComments(): PropertyComment[] {
    const saved = this.storage.getJson<PropertyComment[]>(COMMENTS_KEY, []);
    if (Array.isArray(saved) && saved.length > 0) return saved;
    this.storage.setJson(COMMENTS_KEY, SEED_COMMENTS);
    return [...SEED_COMMENTS];
  }
}
