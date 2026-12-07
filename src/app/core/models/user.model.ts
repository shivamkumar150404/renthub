export type UserRole = 'landlord' | 'tenant';

export interface User {
  id: string;
  name: string;
  email: string;
  password: string; // Demo-only frontend simulation; never use plaintext in production.
  role: UserRole;
  phone?: string;
  createdAt: string;
}

export type PublicUser = Omit<User, 'password'>;
