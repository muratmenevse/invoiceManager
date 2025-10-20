import React from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { format } from 'date-fns';
import {
  ArrowLeft,
  Edit,
  Download,
  Send,
  Eye,
  DollarSign,
  Calendar,
  Building,
  User,
  FileText,
  AlertTriangle
} from 'lucide-react';
import { useInvoicesStore, useClientsStore, useCompanyStore } from '../store';
import { Button, Card, StatusBadge } from '../components/ui';
import { formatCurrency } from '../utils';
import type { InvoiceStatus } from '../types';

const InvoiceDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { getInvoice, updateInvoice } = useInvoicesStore();
  const { getClient } = useClientsStore();
  const { company } = useCompanyStore();

  const invoice = id ? getInvoice(id) : null;
  const client = invoice ? getClient(invoice.clientId) : null;

  if (!invoice) {
    return (
      <div className="text-center py-12">
        <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Invoice not found</h3>
        <p className="text-gray-600 mb-6">The invoice you're looking for doesn't exist.</p>
        <Link to="/invoices">
          <Button className="btn-primary">Back to Invoices</Button>
        </Link>
      </div>
    );
  }

  const getStatusColor = (status: InvoiceStatus): string => {
    switch (status) {
      case 'draft': return 'bg-gray-100 text-gray-800';
      case 'sent': return 'bg-blue-100 text-blue-800';
      case 'viewed': return 'bg-purple-100 text-purple-800';
      case 'paid': return 'bg-green-100 text-green-800';
      case 'overdue': return 'bg-red-100 text-red-800';
      case 'cancelled': return 'bg-gray-100 text-gray-600';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleStatusChange = (newStatus: InvoiceStatus) => {
    updateInvoice(invoice.id, {
      status: newStatus,
      ...(newStatus === 'sent' && !invoice.sentAt && { sentAt: new Date() }),
      ...(newStatus === 'viewed' && !invoice.viewedAt && { viewedAt: new Date() }),
      ...(newStatus === 'paid' && !invoice.paidAt && { paidAt: new Date() }),
    });
  };

  const isOverdue = invoice.status !== 'paid' && invoice.status !== 'cancelled' &&
                   new Date() > new Date(invoice.dateDue);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/invoices')}
            className="text-gray-400 hover:text-gray-600"
          >
            <ArrowLeft className="h-6 w-6" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Invoice #{invoice.number}</h1>
            <p className="text-gray-600">
              Created {format(new Date(invoice.createdAt), 'MMM dd, yyyy')}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(invoice.status)}`}>
            {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
          </span>

          {isOverdue && (
            <div className="flex items-center text-red-600 text-sm">
              <AlertTriangle className="h-4 w-4 mr-1" />
              Overdue
            </div>
          )}

          <Link to={`/invoices/${invoice.id}/edit`}>
            <Button className="btn-secondary">
              <Edit className="h-4 w-4 mr-2" />
              Edit
            </Button>
          </Link>

          <Button className="btn-primary">
            <Download className="h-4 w-4 mr-2" />
            Download PDF
          </Button>
        </div>
      </div>

      {/* Status Updates */}
      {invoice.status !== 'paid' && invoice.status !== 'cancelled' && (
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Update invoice status:
            </div>
            <div className="flex space-x-2">
              {invoice.status === 'draft' && (
                <Button
                  onClick={() => handleStatusChange('sent')}
                  className="btn-primary text-xs px-3 py-1"
                >
                  <Send className="h-3 w-3 mr-1" />
                  Mark as Sent
                </Button>
              )}
              {(invoice.status === 'sent' || invoice.status === 'viewed') && (
                <>
                  <Button
                    onClick={() => handleStatusChange('viewed')}
                    className="btn-secondary text-xs px-3 py-1"
                  >
                    <Eye className="h-3 w-3 mr-1" />
                    Mark as Viewed
                  </Button>
                  <Button
                    onClick={() => handleStatusChange('paid')}
                    className="bg-green-600 hover:bg-green-700 text-white text-xs px-3 py-1 rounded-lg"
                  >
                    <DollarSign className="h-3 w-3 mr-1" />
                    Mark as Paid
                  </Button>
                </>
              )}
            </div>
          </div>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Invoice Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Invoice Header */}
          <Card className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Company Info */}
              <div>
                <div className="flex items-center space-x-3 mb-4">
                  {company?.logo && (
                    <img
                      src={company.logo}
                      alt={company.name}
                      className="h-12 w-12 object-contain"
                    />
                  )}
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">{company?.name}</h2>
                    <p className="text-sm text-gray-600">{company?.email}</p>
                  </div>
                </div>
                {company?.address && (
                  <div className="text-sm text-gray-600">
                    <p>{company.address.street}</p>
                    <p>{company.address.city}, {company.address.state} {company.address.postalCode}</p>
                    <p>{company.address.country}</p>
                  </div>
                )}
              </div>

              {/* Invoice Details */}
              <div className="text-right">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">INVOICE</h1>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Invoice Number:</span>
                    <span className="font-medium">#{invoice.number}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Date Issued:</span>
                    <span>{format(new Date(invoice.dateIssued), 'MMM dd, yyyy')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Due Date:</span>
                    <span className={isOverdue ? 'text-red-600 font-medium' : ''}>
                      {format(new Date(invoice.dateDue), 'MMM dd, yyyy')}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* Client Info */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Bill To</h3>
            {client ? (
              <div>
                <h4 className="font-medium text-gray-900">{client.name}</h4>
                {client.contactPerson && (
                  <p className="text-sm text-gray-600">Attn: {client.contactPerson}</p>
                )}
                <p className="text-sm text-gray-600">{client.email}</p>
                {client.phone && <p className="text-sm text-gray-600">{client.phone}</p>}
                <div className="mt-2 text-sm text-gray-600">
                  <p>{client.address.street}</p>
                  <p>{client.address.city}, {client.address.state} {client.address.postalCode}</p>
                  <p>{client.address.country}</p>
                </div>
              </div>
            ) : (
              <p className="text-gray-500">Client information not available</p>
            )}
          </Card>

          {/* Line Items */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Items</h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-gray-200">
                  <tr className="text-left">
                    <th className="pb-3 text-sm font-medium text-gray-600">Description</th>
                    <th className="pb-3 text-sm font-medium text-gray-600 text-right">Qty</th>
                    <th className="pb-3 text-sm font-medium text-gray-600 text-right">Rate</th>
                    <th className="pb-3 text-sm font-medium text-gray-600 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {invoice.lineItems.map((item, index) => (
                    <tr key={index}>
                      <td className="py-3">
                        <div className="text-sm font-medium text-gray-900">{item.description}</div>
                        {item.unit && (
                          <div className="text-xs text-gray-500">per {item.unit}</div>
                        )}
                      </td>
                      <td className="py-3 text-right text-sm text-gray-900">{item.quantity}</td>
                      <td className="py-3 text-right text-sm text-gray-900">
                        {formatCurrency(item.rate)}
                      </td>
                      <td className="py-3 text-right text-sm font-medium text-gray-900">
                        {formatCurrency(item.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Totals */}
            <div className="mt-6 border-t pt-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Subtotal:</span>
                  <span className="text-gray-900">{formatCurrency(invoice.subtotal)}</span>
                </div>
                {invoice.taxTotal > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Tax:</span>
                    <span className="text-gray-900">{formatCurrency(invoice.taxTotal)}</span>
                  </div>
                )}
                {invoice.discountAmount && invoice.discountAmount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">
                      Discount {invoice.discountType === 'percentage' ? '(%)' : ''}:
                    </span>
                    <span className="text-gray-900">
                      -{formatCurrency(invoice.discountAmount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-lg font-semibold border-t pt-2">
                  <span className="text-gray-900">Total:</span>
                  <span className="text-gray-900">{formatCurrency(invoice.total)}</span>
                </div>
              </div>
            </div>
          </Card>

          {/* Notes and Terms */}
          {(invoice.notes || invoice.termsAndConditions) && (
            <Card className="p-6">
              {invoice.notes && (
                <div className="mb-4">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Notes</h3>
                  <p className="text-sm text-gray-600 whitespace-pre-wrap">{invoice.notes}</p>
                </div>
              )}
              {invoice.termsAndConditions && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Terms & Conditions</h3>
                  <p className="text-sm text-gray-600 whitespace-pre-wrap">{invoice.termsAndConditions}</p>
                </div>
              )}
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Stats */}
          <Card className="p-4">
            <h3 className="font-medium text-gray-900 mb-3">Invoice Summary</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <DollarSign className="h-4 w-4 text-gray-400" />
                  <span className="text-sm text-gray-600">Amount</span>
                </div>
                <span className="text-sm font-medium">{formatCurrency(invoice.total)}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4 text-gray-400" />
                  <span className="text-sm text-gray-600">Due Date</span>
                </div>
                <span className={`text-sm ${isOverdue ? 'text-red-600 font-medium' : ''}`}>
                  {format(new Date(invoice.dateDue), 'MMM dd')}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <User className="h-4 w-4 text-gray-400" />
                  <span className="text-sm text-gray-600">Client</span>
                </div>
                <span className="text-sm font-medium">{client?.name || 'Unknown'}</span>
              </div>
            </div>
          </Card>

          {/* Activity Timeline */}
          <Card className="p-4">
            <h3 className="font-medium text-gray-900 mb-3">Activity</h3>
            <div className="space-y-3">
              <div className="flex items-start space-x-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                <div className="flex-1">
                  <p className="text-sm text-gray-900">Invoice created</p>
                  <p className="text-xs text-gray-500">
                    {format(new Date(invoice.createdAt), 'MMM dd, yyyy h:mm a')}
                  </p>
                </div>
              </div>

              {invoice.sentAt && (
                <div className="flex items-start space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-900">Invoice sent</p>
                    <p className="text-xs text-gray-500">
                      {format(new Date(invoice.sentAt), 'MMM dd, yyyy h:mm a')}
                    </p>
                  </div>
                </div>
              )}

              {invoice.viewedAt && (
                <div className="flex items-start space-x-2">
                  <div className="w-2 h-2 bg-purple-500 rounded-full mt-2"></div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-900">Invoice viewed</p>
                    <p className="text-xs text-gray-500">
                      {format(new Date(invoice.viewedAt), 'MMM dd, yyyy h:mm a')}
                    </p>
                  </div>
                </div>
              )}

              {invoice.paidAt && (
                <div className="flex items-start space-x-2">
                  <div className="w-2 h-2 bg-green-600 rounded-full mt-2"></div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-900">Payment received</p>
                    <p className="text-xs text-gray-500">
                      {format(new Date(invoice.paidAt), 'MMM dd, yyyy h:mm a')}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default InvoiceDetail;