export type ProductCategory = 'Oil Products' | 'Agricultural Commodities';

export interface VerifiedProduct {
  id: string;
  name: string;
  category: ProductCategory;
  description: string;
  image: string;
  imageWidth?: number;
  imageHeight?: number;
  accent: string;
  tradeStatus: string;
  specifications: {
    purityGrade: string;
    packaging: string;
    moq: string;
    shelfLife: string;
    storage: string;
  };
}

export interface CompanyInfo {
  name: string;
  tagline: string;
  establishedYear: number;
  businessRole: string;
  address: string;
  addressLines: string[];
  city: string;
  state: string;
  pincode: string;
  country: string;
}

export interface ProcessStep {
  stepNumber: string;
  title: string;
  description: string;
}

export interface GalleryItem {
  src: string;
  alt: string;
  label: string;
  disclaimer: string;
}

export interface EnquiryFormData {
  fullName: string;
  companyName: string;
  email: string;
  phone: string;
  productName: string;
  message: string;
}

export type AccountType =
  | 'Wholesale Buyer'
  | 'Business Partner'
  | 'Distributor'
  | 'Retailer';

export type AppRole = 'customer' | 'admin' | 'owner';

export type AdminStatus = 'none' | 'pending' | 'approved' | 'revoked';

export type AdminAction = 'approve' | 'promote' | 'revoke';

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  company_name: string;
  phone: string;
  account_type: AccountType;
  created_at: string;
  updated_at: string;
}

export interface UserRoleRecord {
  user_id: string;
  role: AppRole;
  admin_status: AdminStatus;
  approved_by: string | null;
  approved_at: string | null;
}

export interface ManagedAccount {
  user_id: string;
  email: string;
  full_name: string;
  company_name: string;
  phone: string;
  account_type: AccountType;
  role: AppRole;
  admin_status: AdminStatus;
  email_confirmed_at: string | null;
  created_at: string;
}

export type EnquiryStatus = 'Pending' | 'Reviewed' | 'Processing' | 'Completed';

export interface WholesaleEnquiry {
  id: string;
  user_id: string | null;
  full_name: string;
  company_name: string;
  email: string;
  phone: string;
  product_name: string;
  message: string;
  status: EnquiryStatus;
  created_at: string;
  updated_at: string;
}
