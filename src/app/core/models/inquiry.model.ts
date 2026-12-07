export interface PropertyInquiry {
  id: string;
  propertyId: string;
  propertyTitle: string;
  landlordId: string;
  tenantId?: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  createdAt: string;
}
