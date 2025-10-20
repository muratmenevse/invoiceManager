// Utility functions for the invoice application

import { format, addDays, isAfter } from 'date-fns';
import type { LineItem } from '../types';

// Date utilities
export const formatDate = (date: Date | string, formatString: string = 'PPP'): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return format(dateObj, formatString);
};

export const formatShortDate = (date: Date | string): string => {
  return formatDate(date, 'MMM dd, yyyy');
};

export const addDaysToDate = (date: Date | string, days: number): Date => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return addDays(dateObj, days);
};

// Currency utilities
export const formatCurrency = (
  amount: number,
  currency: string = 'USD',
  locale: string = 'en-US'
): string => {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

// Invoice calculations
export const calculateLineItemAmount = (quantity: number, rate: number): number => {
  return Math.round((quantity * rate) * 100) / 100; // Round to 2 decimal places
};

export const calculateLineItemTax = (amount: number, taxRate: number): number => {
  return Math.round((amount * (taxRate / 100)) * 100) / 100;
};

export const calculateInvoiceSubtotal = (lineItems: LineItem[]): number => {
  return lineItems.reduce((sum, item) => sum + item.amount, 0);
};

export const calculateInvoiceTaxTotal = (lineItems: LineItem[]): number => {
  return lineItems.reduce((sum, item) => sum + (item.taxAmount || 0), 0);
};

export const calculateInvoiceTotal = (lineItems: LineItem[], discountAmount: number = 0): number => {
  const subtotal = calculateInvoiceSubtotal(lineItems);
  const taxTotal = calculateInvoiceTaxTotal(lineItems);
  return Math.max(0, subtotal + taxTotal - discountAmount);
};

// Status utilities
export const getStatusColor = (status: string): string => {
  const colors = {
    draft: 'gray',
    sent: 'blue',
    viewed: 'yellow',
    paid: 'green',
    overdue: 'red',
    cancelled: 'gray',
  };
  return colors[status as keyof typeof colors] || 'gray';
};

export const getStatusLabel = (status: string): string => {
  const labels = {
    draft: 'Draft',
    sent: 'Sent',
    viewed: 'Viewed',
    paid: 'Paid',
    overdue: 'Overdue',
    cancelled: 'Cancelled',
  };
  return labels[status as keyof typeof labels] || status;
};

// File utilities
export const convertImageToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const validateImageFile = (file: File): { valid: boolean; error?: string } => {
  const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
  const maxSize = 5 * 1024 * 1024; // 5MB

  if (!validTypes.includes(file.type)) {
    return { valid: false, error: 'Please select a valid image file (JPEG, PNG, GIF, or WebP)' };
  }

  if (file.size > maxSize) {
    return { valid: false, error: 'Image file size must be less than 5MB' };
  }

  return { valid: true };
};

// Color utilities
export const isColorLight = (hex: string): boolean => {
  const rgb = hexToRgb(hex);
  if (!rgb) return true;

  // Calculate luminance
  const luminance = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
  return luminance > 0.5;
};

export const hexToRgb = (hex: string): { r: number; g: number; b: number } | null => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : null;
};

// Invoice number generation
export const generateInvoiceNumber = (
  prefix: string,
  format: 'sequential' | 'date-based' | 'custom',
  lastNumber?: string
): string => {
  const today = new Date();

  switch (format) {
    case 'sequential':
      const lastNum = lastNumber ? parseInt(lastNumber.replace(/\D/g, '')) : 0;
      return `${prefix}${(lastNum + 1).toString().padStart(4, '0')}`;

    case 'date-based':
      const year = today.getFullYear();
      const month = (today.getMonth() + 1).toString().padStart(2, '0');
      const day = today.getDate().toString().padStart(2, '0');
      const sequence = '001'; // This would need to be calculated based on existing invoices for the day
      return `${prefix}${year}${month}${day}-${sequence}`;

    case 'custom':
    default:
      return `${prefix}${Date.now().toString().slice(-6)}`;
  }
};