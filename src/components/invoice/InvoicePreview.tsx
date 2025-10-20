import React from 'react';
import { motion } from 'framer-motion';
import { FileText, Download, Send, Eye } from 'lucide-react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import StatusBadge from '../ui/StatusBadge';
import { useCompanyStore, useClientsStore } from '../../store';
import { formatCurrency, formatDate, calculateInvoiceSubtotal, calculateInvoiceTaxTotal, calculateInvoiceTotal } from '../../utils';
import type { InvoiceFormData, LineItem } from '../../types';

interface InvoicePreviewProps {
  formData: InvoiceFormData;
  lineItems: Omit<LineItem, 'id' | 'amount' | 'taxAmount'>[];
  onSaveAsDraft?: () => void;
  onSendInvoice?: () => void;
  onDownloadPDF?: () => void;
  loading?: boolean;
  className?: string;
}

const InvoicePreview: React.FC<InvoicePreviewProps> = ({
  formData,
  lineItems,
  onSaveAsDraft,
  onSendInvoice,
  onDownloadPDF,
  loading = false,
  className = '',
}) => {
  const { company } = useCompanyStore();
  const { getClient } = useClientsStore();

  const client = getClient(formData.clientId);

  // Convert line items to full line items with calculations
  const fullLineItems: LineItem[] = lineItems.map((item, index) => ({
    ...item,
    id: `temp-${index}`,
    amount: item.quantity * item.rate,
    taxAmount: (item.quantity * item.rate) * ((item.taxRate || 0) / 100),
  }));

  const subtotal = calculateInvoiceSubtotal(fullLineItems);
  const taxTotal = calculateInvoiceTaxTotal(fullLineItems);
  const discountAmount = formData.discountAmount || 0;
  const total = calculateInvoiceTotal(fullLineItems, discountAmount);

  if (!company || !client) {
    return (
      <Card className={className}>
        <Card.Content>
          <p className="text-gray-600">Please select a client and ensure company information is complete.</p>
        </Card.Content>
      </Card>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`space-y-6 ${className}`}
    >
      {/* Preview Header */}
      <Card>
        <Card.Header>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Eye className="h-5 w-5 text-gray-400" />
              <Card.Title>Invoice Preview</Card.Title>
            </div>
            <StatusBadge status="draft" />
          </div>
          <Card.Description>
            Preview how your invoice will look before sending
          </Card.Description>
        </Card.Header>
      </Card>

      {/* Invoice Preview */}
      <Card padding="none" className="overflow-hidden">
        <div className="bg-white">
          {/* Header with Branding */}
          <div
            className="p-8 text-white"
            style={{ backgroundColor: company.brandColors.headerBackground }}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-4">
                {company.logo && (
                  <div className="h-16 w-16 bg-white rounded-lg p-2 flex-shrink-0">
                    <img
                      src={company.logo}
                      alt={company.name}
                      className="h-full w-full object-contain"
                    />
                  </div>
                )}
                <div>
                  <h1 className="text-2xl font-bold">{company.name}</h1>
                  <div className="text-sm opacity-90 space-y-1 mt-2">
                    <p>{company.address.street}</p>
                    <p>
                      {company.address.city}, {company.address.state} {company.address.postalCode}
                    </p>
                    <p>{company.address.country}</p>
                    {company.email && <p>{company.email}</p>}
                    {company.phone && <p>{company.phone}</p>}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <h2 className="text-3xl font-bold">INVOICE</h2>
                <p className="text-lg opacity-90 mt-1">Draft Preview</p>
              </div>
            </div>
          </div>

          {/* Invoice Details */}
          <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
              {/* Bill To */}
              <div>
                <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-3">
                  Bill To
                </h3>
                <div className="space-y-1" style={{ color: company.brandColors.textColor }}>
                  <p className="font-semibold text-lg">{client.name}</p>
                  {client.contactPerson && (
                    <p className="text-gray-600">Attn: {client.contactPerson}</p>
                  )}
                  <p>{client.address.street}</p>
                  <p>
                    {client.address.city}, {client.address.state} {client.address.postalCode}
                  </p>
                  <p>{client.address.country}</p>
                  {client.email && <p>{client.email}</p>}
                  {client.phone && <p>{client.phone}</p>}
                </div>
              </div>

              {/* Invoice Info */}
              <div>
                <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-3">
                  Invoice Details
                </h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Issue Date:</span>
                    <span style={{ color: company.brandColors.textColor }}>
                      {formatDate(formData.dateIssued, 'PPP')}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Due Date:</span>
                    <span style={{ color: company.brandColors.textColor }}>
                      {formatDate(formData.dateDue, 'PPP')}
                    </span>
                  </div>
                  {client.paymentTerms && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Payment Terms:</span>
                      <span style={{ color: company.brandColors.textColor }}>
                        Net {client.paymentTerms} days
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Line Items */}
            <div className="mb-8">
              <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-4">
                Items
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b-2 border-gray-200">
                      <th className="text-left py-3 text-sm font-medium text-gray-500 uppercase tracking-wide">
                        Description
                      </th>
                      <th className="text-center py-3 text-sm font-medium text-gray-500 uppercase tracking-wide">
                        Qty
                      </th>
                      <th className="text-center py-3 text-sm font-medium text-gray-500 uppercase tracking-wide">
                        Unit
                      </th>
                      <th className="text-right py-3 text-sm font-medium text-gray-500 uppercase tracking-wide">
                        Rate
                      </th>
                      <th className="text-right py-3 text-sm font-medium text-gray-500 uppercase tracking-wide">
                        Amount
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {fullLineItems.map((item, index) => (
                      <tr key={index} className="border-b border-gray-100">
                        <td className="py-4 text-sm" style={{ color: company.brandColors.textColor }}>
                          <div>
                            <p className="font-medium">{item.description || 'Item description'}</p>
                            {item.taxRate && item.taxRate > 0 && (
                              <p className="text-xs text-gray-500">Tax: {item.taxRate}%</p>
                            )}
                          </div>
                        </td>
                        <td className="py-4 text-sm text-center" style={{ color: company.brandColors.textColor }}>
                          {item.quantity}
                        </td>
                        <td className="py-4 text-sm text-center text-gray-600">
                          {item.unit}
                        </td>
                        <td className="py-4 text-sm text-right" style={{ color: company.brandColors.textColor }}>
                          {formatCurrency(item.rate)}
                        </td>
                        <td className="py-4 text-sm text-right font-medium" style={{ color: company.brandColors.textColor }}>
                          {formatCurrency(item.amount + (item.taxAmount || 0))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Totals */}
            <div className="flex justify-end">
              <div className="w-full max-w-sm space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Subtotal:</span>
                  <span style={{ color: company.brandColors.textColor }}>
                    {formatCurrency(subtotal)}
                  </span>
                </div>
                {taxTotal > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Tax:</span>
                    <span style={{ color: company.brandColors.textColor }}>
                      {formatCurrency(taxTotal)}
                    </span>
                  </div>
                )}
                {discountAmount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">
                      Discount {formData.discountType === 'percentage' ? '(%)' : ''}:
                    </span>
                    <span className="text-red-600">
                      -{formatCurrency(discountAmount)}
                    </span>
                  </div>
                )}
                <div className="border-t border-gray-200 pt-2">
                  <div className="flex justify-between">
                    <span className="text-lg font-semibold text-gray-900">Total:</span>
                    <span
                      className="text-2xl font-bold"
                      style={{ color: company.brandColors.primary }}
                    >
                      {formatCurrency(total)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Notes */}
            {formData.notes && (
              <div className="mt-8 p-4 bg-gray-50 rounded-lg">
                <h4 className="text-sm font-medium text-gray-700 mb-2">Notes</h4>
                <p className="text-sm text-gray-600 whitespace-pre-wrap">{formData.notes}</p>
              </div>
            )}

            {/* Terms */}
            {formData.termsAndConditions && (
              <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                <h4 className="text-sm font-medium text-gray-700 mb-2">Terms & Conditions</h4>
                <p className="text-xs text-gray-600 whitespace-pre-wrap">{formData.termsAndConditions}</p>
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Action Buttons */}
      <Card>
        <Card.Content>
          <div className="flex flex-wrap gap-3 justify-center">
            <Button
              variant="outline"
              icon={FileText}
              onClick={onSaveAsDraft}
              disabled={loading}
            >
              Save as Draft
            </Button>
            <Button
              variant="outline"
              icon={Download}
              onClick={onDownloadPDF}
              disabled={loading}
            >
              Download PDF
            </Button>
            <Button
              icon={Send}
              onClick={onSendInvoice}
              disabled={loading}
              loading={loading}
            >
              Send Invoice
            </Button>
          </div>
        </Card.Content>
      </Card>
    </motion.div>
  );
};

export default InvoicePreview;