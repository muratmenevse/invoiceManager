import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, Save, Send, Download, Plus } from 'lucide-react';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import LineItemEditor from '../components/invoice/LineItemEditor';
import InvoicePreview from '../components/invoice/InvoicePreview';
import { useCompanyStore, useClientsStore, useInvoicesStore } from '../store';
import { addDaysToDate } from '../utils';
import type { InvoiceFormData, LineItem } from '../types';

const invoiceSchema = z.object({
  clientId: z.string().min(1, 'Please select a client'),
  dateIssued: z.string().min(1, 'Issue date is required'),
  dateDue: z.string().min(1, 'Due date is required'),
  notes: z.string().optional(),
  termsAndConditions: z.string().optional(),
  discountAmount: z.number().min(0, 'Discount must be positive').optional(),
  discountType: z.enum(['fixed', 'percentage']).optional(),
});

type InvoiceFormValues = z.infer<typeof invoiceSchema>;

const InvoiceForm: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { company } = useCompanyStore();
  const { clients } = useClientsStore();
  const { addInvoice, updateInvoice, getInvoice } = useInvoicesStore();

  const [currentStep, setCurrentStep] = useState(1);
  const [lineItems, setLineItems] = useState<Omit<LineItem, 'id' | 'amount' | 'taxAmount'>[]>([]);
  const [saving, setSaving] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors, isValid },
  } = useForm<InvoiceFormValues>({
    resolver: zodResolver(invoiceSchema),
    defaultValues: {
      dateIssued: new Date().toISOString().split('T')[0],
      dateDue: addDaysToDate(new Date(), company?.defaultPaymentTerms || 30)
        .toISOString()
        .split('T')[0],
      notes: company?.defaultNotes || '',
      termsAndConditions: company?.defaultTermsAndConditions || '',
      discountType: 'fixed',
      discountAmount: 0,
    },
    mode: 'onChange',
  });

  const formData = watch();
  const selectedClient = clients.find(client => client.id === formData.clientId);

  // Load invoice for editing
  useEffect(() => {
    if (id) {
      const invoice = getInvoice(id);
      if (invoice) {
        setIsEditMode(true);
        setValue('clientId', invoice.clientId);
        setValue('dateIssued', invoice.dateIssued.toISOString().split('T')[0]);
        setValue('dateDue', invoice.dateDue.toISOString().split('T')[0]);
        setValue('notes', invoice.notes || '');
        setValue('termsAndConditions', invoice.termsAndConditions || '');
        setValue('discountAmount', invoice.discountAmount || 0);
        setValue('discountType', invoice.discountType || 'fixed');

        // Convert invoice line items to form format
        const formLineItems = invoice.lineItems.map(item => ({
          description: item.description,
          quantity: item.quantity,
          unit: item.unit,
          rate: item.rate,
          taxRate: item.taxRate,
        }));
        setLineItems(formLineItems);
      }
    }
  }, [id, getInvoice, setValue]);

  // Update due date when client changes (if they have custom payment terms)
  useEffect(() => {
    if (selectedClient?.paymentTerms && !isEditMode) {
      const newDueDate = addDaysToDate(
        new Date(formData.dateIssued),
        selectedClient.paymentTerms
      );
      setValue('dateDue', newDueDate.toISOString().split('T')[0]);
    }
  }, [selectedClient, formData.dateIssued, setValue, isEditMode]);

  const handleSaveAsDraft = async () => {
    setSaving(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500)); // Simulate API call

      const invoiceData = {
        ...formData,
        dateIssued: new Date(formData.dateIssued),
        dateDue: new Date(formData.dateDue),
        lineItems,
        status: 'draft' as const,
      };

      if (isEditMode && id) {
        updateInvoice(id, invoiceData);
      } else {
        addInvoice(invoiceData);
      }

      navigate('/invoices');
    } finally {
      setSaving(false);
    }
  };

  const handleSendInvoice = async () => {
    setSaving(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate sending

      const invoiceData = {
        ...formData,
        dateIssued: new Date(formData.dateIssued),
        dateDue: new Date(formData.dateDue),
        lineItems,
        status: 'sent' as const,
      };

      if (isEditMode && id) {
        updateInvoice(id, { ...invoiceData, sentAt: new Date() });
      } else {
        addInvoice({ ...invoiceData, sentAt: new Date() });
      }

      navigate('/invoices');
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadPDF = () => {
    // PDF generation will be implemented later
    console.log('Download PDF functionality coming soon');
  };

  const canProceedToPreview = isValid && lineItems.length > 0 && lineItems.some(item => item.description.trim() !== '');

  const totalSteps = 3;

  if (!company) {
    return (
      <div className="flex items-center justify-center h-64">
        <Card>
          <Card.Content>
            <p className="text-gray-600">Please complete company setup first.</p>
          </Card.Content>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            size="sm"
            icon={ArrowLeft}
            onClick={() => navigate('/invoices')}
          >
            Back to Invoices
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {isEditMode ? 'Edit Invoice' : 'Create New Invoice'}
            </h1>
            <p className="text-gray-600">
              {isEditMode ? 'Update your invoice details' : 'Fill in the details to create a new invoice'}
            </p>
          </div>
        </div>
      </div>

      {/* Progress Steps */}
      <Card>
        <Card.Content>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">
              Step {currentStep} of {totalSteps}
            </h3>
            <div className="text-sm text-gray-500">
              {currentStep === 1 && 'Invoice Details'}
              {currentStep === 2 && 'Line Items'}
              {currentStep === 3 && 'Review & Send'}
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-primary-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(currentStep / totalSteps) * 100}%` }}
            />
          </div>
        </Card.Content>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Step 1: Invoice Details */}
          {currentStep === 1 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              <Card>
                <Card.Header>
                  <Card.Title>Invoice Details</Card.Title>
                  <Card.Description>
                    Basic information about the invoice
                  </Card.Description>
                </Card.Header>

                <Card.Content>
                  <div className="space-y-6">
                    {/* Client Selection */}
                    <div>
                      <label className="form-label">Client *</label>
                      <div className="flex space-x-3">
                        <select
                          {...register('clientId')}
                          className="form-input flex-1"
                        >
                          <option value="">Select a client</option>
                          {clients.map(client => (
                            <option key={client.id} value={client.id}>
                              {client.name}
                            </option>
                          ))}
                        </select>
                        <Button
                          variant="outline"
                          size="sm"
                          icon={Plus}
                          onClick={() => navigate('/clients/new')}
                        >
                          Add Client
                        </Button>
                      </div>
                      {errors.clientId && (
                        <p className="text-sm text-red-600 mt-1">{errors.clientId.message}</p>
                      )}
                    </div>

                    {/* Dates */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <Input
                        label="Issue Date"
                        type="date"
                        {...register('dateIssued')}
                        error={errors.dateIssued?.message}
                        required
                      />
                      <Input
                        label="Due Date"
                        type="date"
                        {...register('dateDue')}
                        error={errors.dateDue?.message}
                        required
                      />
                    </div>

                    {/* Discount */}
                    <div className="space-y-4">
                      <h4 className="text-md font-medium text-gray-900">Discount (Optional)</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="form-label">Discount Type</label>
                          <select
                            {...register('discountType')}
                            className="form-input"
                          >
                            <option value="fixed">Fixed Amount</option>
                            <option value="percentage">Percentage</option>
                          </select>
                        </div>
                        <Controller
                          name="discountAmount"
                          control={control}
                          render={({ field }) => (
                            <Input
                              label="Discount Amount"
                              type="number"
                              step="0.01"
                              min="0"
                              {...field}
                              value={field.value || ''}
                              onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                              error={errors.discountAmount?.message}
                              placeholder="0.00"
                            />
                          )}
                        />
                      </div>
                    </div>

                    {/* Notes */}
                    <div>
                      <label className="form-label">Invoice Notes</label>
                      <textarea
                        {...register('notes')}
                        className="form-input h-24 resize-none"
                        placeholder="Add any notes for this invoice..."
                      />
                    </div>

                    {/* Terms */}
                    <div>
                      <label className="form-label">Terms & Conditions</label>
                      <textarea
                        {...register('termsAndConditions')}
                        className="form-input h-32 resize-none"
                        placeholder="Enter terms and conditions..."
                      />
                    </div>
                  </div>
                </Card.Content>

                <Card.Footer>
                  <div className="flex justify-end">
                    <Button
                      onClick={() => setCurrentStep(2)}
                      disabled={!formData.clientId}
                    >
                      Next: Add Items
                    </Button>
                  </div>
                </Card.Footer>
              </Card>
            </motion.div>
          )}

          {/* Step 2: Line Items */}
          {currentStep === 2 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              <Card>
                <Card.Header>
                  <Card.Title>Invoice Items</Card.Title>
                  <Card.Description>
                    Add the products or services for this invoice
                  </Card.Description>
                </Card.Header>

                <Card.Content>
                  <LineItemEditor
                    items={lineItems}
                    onChange={setLineItems}
                    currency="USD"
                  />
                </Card.Content>

                <Card.Footer>
                  <div className="flex justify-between">
                    <Button
                      variant="outline"
                      onClick={() => setCurrentStep(1)}
                    >
                      Back: Invoice Details
                    </Button>
                    <Button
                      onClick={() => setCurrentStep(3)}
                      disabled={!canProceedToPreview}
                    >
                      Next: Review & Send
                    </Button>
                  </div>
                </Card.Footer>
              </Card>
            </motion.div>
          )}

          {/* Step 3: Preview */}
          {currentStep === 3 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              <div className="flex justify-between">
                <Button
                  variant="outline"
                  onClick={() => setCurrentStep(2)}
                >
                  Back: Edit Items
                </Button>
              </div>
            </motion.div>
          )}
        </div>

        {/* Preview Sidebar */}
        <div className="lg:col-span-1">
          {currentStep === 3 ? (
            <InvoicePreview
              formData={formData as InvoiceFormData}
              lineItems={lineItems}
              onSaveAsDraft={handleSaveAsDraft}
              onSendInvoice={handleSendInvoice}
              onDownloadPDF={handleDownloadPDF}
              loading={saving}
            />
          ) : (
            <Card className="sticky top-6">
              <Card.Header>
                <Card.Title>Invoice Summary</Card.Title>
              </Card.Header>
              <Card.Content>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Client:</span>
                    <span className="font-medium">
                      {selectedClient?.name || 'Not selected'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Items:</span>
                    <span className="font-medium">{lineItems.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Status:</span>
                    <span className="font-medium">Draft</span>
                  </div>
                  <div className="pt-3 border-t border-gray-200">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Estimated Total:</span>
                      <span className="font-medium text-lg">
                        {lineItems.length > 0 ? '$0.00' : '—'}
                      </span>
                    </div>
                  </div>
                </div>
              </Card.Content>

              <Card.Footer>
                <div className="space-y-2 w-full">
                  <Button
                    variant="outline"
                    size="sm"
                    icon={Save}
                    onClick={handleSaveAsDraft}
                    disabled={!canProceedToPreview || saving}
                    className="w-full"
                  >
                    Save Draft
                  </Button>
                  <p className="text-xs text-gray-500 text-center">
                    You can save and continue editing later
                  </p>
                </div>
              </Card.Footer>
            </Card>
          )}
        </div>
      </div>

      {saving && (
        <LoadingSpinner.Overlay show={saving}>
          <p>
            {saving && currentStep === 3 ? 'Sending invoice...' : 'Saving invoice...'}
          </p>
        </LoadingSpinner.Overlay>
      )}
    </div>
  );
};

export default InvoiceForm;