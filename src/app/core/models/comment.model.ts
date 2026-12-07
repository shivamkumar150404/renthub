import { UserRole } from './user.model';

export interface PropertyComment {
  id: string;
  propertyId: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  content: string;
  parentId: string | null;
  createdAt: string;
  updatedAt?: string;
}
