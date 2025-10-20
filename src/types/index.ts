// Core domain types for the invoice application

export interface Company {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  website?: string;
  address: Address;
  logo?: string; // Base64 encoded image or URL
  brandColors: BrandColors;
  taxId?: string;
  invoiceNumberPrefix: string;
  invoiceNumberFormat: 'sequential' | 'date-based' | 'custom';
  defaultPaymentTerms: number; // days
  defaultNotes?: string;
  defaultTermsAndConditions?: string;
}

export interface BrandColors {
  primary: string;
  secondary?: string;
  accent?: string;
  headerBackground: string;
  textColor: string;
}

export interface Address {
  street: string;
  city: string;
  state?: string;
  postalCode: string;
  country: string;
}

export interface Client {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  address: Address;
  contactPerson?: string;
  taxId?: string;
  paymentTerms?: number; // Override company default
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  unit: string; // e.g., 'hours', 'pieces', 'kg', etc.
  rate: number; // Price per unit
  amount: number; // Calculated: quantity * rate
  taxRate?: number; // Percentage
  taxAmount?: number; // Calculated
}

export interface Invoice {
  id: string;
  number: string; // Human-readable invoice number
  companyId: string;
  clientId: string;
  status: InvoiceStatus;
  dateIssued: Date;
  dateDue: Date;
  lineItems: LineItem[];
  subtotal: number; // Sum of all line item amounts
  taxTotal: number; // Sum of all tax amounts
  total: number; // Subtotal + taxTotal
  discountAmount?: number;
  discountType?: 'fixed' | 'percentage';
  currency: string; // ISO currency code (USD, EUR, etc.)
  notes?: string;
  termsAndConditions?: string;
  paymentInstructions?: string;
  createdAt: Date;
  updatedAt: Date;
  sentAt?: Date;
  paidAt?: Date;
  viewedAt?: Date;
}

export type InvoiceStatus = 'draft' | 'sent' | 'viewed' | 'paid' | 'overdue' | 'cancelled';

// Form types for better form handling
export interface InvoiceFormData {
  clientId: string;
  dateIssued: string; // ISO date string for forms
  dateDue: string;
  lineItems: Omit<LineItem, 'id' | 'amount' | 'taxAmount'>[];
  notes?: string;
  termsAndConditions?: string;
  discountAmount?: number;
  discountType?: 'fixed' | 'percentage';
}

export interface CompanyFormData {
  name: string;
  email?: string;
  phone?: string;
  website?: string;
  address: Address;
  taxId?: string;
  invoiceNumberPrefix: string;
  invoiceNumberFormat: 'sequential' | 'date-based' | 'custom';
  defaultPaymentTerms: number;
  defaultNotes?: string;
  defaultTermsAndConditions?: string;
}

export interface DashboardStats {
  totalInvoices: number;
  totalRevenue: number;
  paidInvoices: number;
  pendingInvoices: number;
  overdueInvoices: number;
  averageInvoiceValue: number;
  monthlyRevenue: { month: string; revenue: number }[];
  recentInvoices: Invoice[];
  topClients: { client: Client; totalRevenue: number }[];
}