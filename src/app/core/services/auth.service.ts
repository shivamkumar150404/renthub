import { Injectable, computed, inject, signal } from '@angular/core';
import { PublicUser, User, UserRole } from '../models/user.model';
import { StorageService } from './storage.service';

const USERS_KEY = 'renthub_users';
const SESSION_KEY = 'renthub_session_user_id';

const SEED_USERS: User[] = [
  {
    id: 'user-landlord-1',
    name: 'Aarav Mehta',
    email: 'landlord@renthub.demo',
    password: 'Password@123',
    role: 'landlord',
    phone: '+1 (555) 234-5678',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'user-tenant-1',
    name: 'Priya Sharma',
    email: 'tenant@renthub.demo',
    password: 'Password@123',
    role: 'tenant',
    phone: '+1 (555) 876-5432',
    createdAt: '2026-01-12T11:30:00.000Z',
  },
];

export interface AuthResult {
  ok: boolean;
  error?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly storage = inject(StorageService);

  private readonly _users = signal<User[]>(this.loadUsers());
  private readonly _currentUserId = signal<string | null>(
    this.storage.getJson<string | null>(SESSION_KEY, null),
  );

  readonly currentUser = computed<PublicUser | null>(() => {
    const id = this._currentUserId();
    if (!id) return null;
    const found = this._users().find((u) => u.id === id);
    if (!found) return null;
    const { password: _, ...pub } = found;
    return pub;
  });

  readonly isAuthenticated = computed(() => this.currentUser() !== null);
  readonly isLandlord = computed(() => this.currentUser()?.role === 'landlord');
  readonly isTenant = computed(() => this.currentUser()?.role === 'tenant');

  login(email: string, password: string): AuthResult {
    const normalized = email.trim().toLowerCase();
    const user = this._users().find((u) => u.email.toLowerCase() === normalized);
    if (!user || user.password !== password) {
      return { ok: false, error: 'Invalid email or password.' };
    }
    this._currentUserId.set(user.id);
    this.storage.setJson(SESSION_KEY, user.id);
    return { ok: true };
  }

  register(payload: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
  }): AuthResult {
    const normalized = payload.email.trim().toLowerCase();
    const exists = this._users().some((u) => u.email.toLowerCase() === normalized);
    if (exists) {
      return { ok: false, error: 'An account with this email already exists.' };
    }

    const newUser: User = {
      id: crypto.randomUUID ? crypto.randomUUID() : `user-${Date.now()}`,
      name: payload.name.trim(),
      email: normalized,
      password: payload.password,
      role: payload.role,
      createdAt: new Date().toISOString(),
    };

    this._users.update((list) => [...list, newUser]);
    this.storage.setJson(USERS_KEY, this._users());
    this._currentUserId.set(newUser.id);
    this.storage.setJson(SESSION_KEY, newUser.id);
    return { ok: true };
  }

  updateProfile(patch: { name: string; phone?: string }): AuthResult {
    const current = this.currentUser();
    if (!current) return { ok: false, error: 'You must be logged in.' };

    this._users.update((list) =>
      list.map((u) =>
        u.id === current.id
          ? { ...u, name: patch.name.trim(), phone: patch.phone?.trim() ?? '' }
          : u,
      ),
    );
    this.storage.setJson(USERS_KEY, this._users());
    return { ok: true };
  }

  logout(): void {
    this._currentUserId.set(null);
    this.storage.remove(SESSION_KEY);
  }

  private loadUsers(): User[] {
    const saved = this.storage.getJson<User[]>(USERS_KEY, []);
    const list = Array.isArray(saved) ? [...saved] : [];
    let changed = false;

    for (const demo of SEED_USERS) {
      const idx = list.findIndex((u) => u.email.toLowerCase() === demo.email.toLowerCase());
      if (idx === -1) {
        list.push(demo);
        changed = true;
      } else if (list[idx].password !== demo.password) {
        list[idx] = { ...list[idx], password: demo.password, role: demo.role };
        changed = true;
      }
    }

    if (changed || list.length === 0) {
      this.storage.setJson(USERS_KEY, list);
    }
    return list;
  }
}
