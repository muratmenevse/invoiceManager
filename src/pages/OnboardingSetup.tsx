import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FileText, ArrowRight } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';
import { useCompanyStore } from '../store';
import type { CompanyFormData, BrandColors } from '../types';

const companySchema = z.object({
  name: z.string().min(1, 'Company name is required'),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  phone: z.string().optional(),
  website: z.string().optional(),
  address: z.object({
    street: z.string().min(1, 'Street address is required'),
    city: z.string().min(1, 'City is required'),
    state: z.string().optional(),
    postalCode: z.string().min(1, 'Postal code is required'),
    country: z.string().min(1, 'Country is required'),
  }),
  taxId: z.string().optional(),
  invoiceNumberPrefix: z.string().min(1, 'Invoice prefix is required'),
  invoiceNumberFormat: z.enum(['sequential', 'date-based', 'custom']),
  defaultPaymentTerms: z.number().min(1, 'Payment terms must be at least 1 day'),
  defaultNotes: z.string().optional(),
  defaultTermsAndConditions: z.string().optional(),
});

type CompanyFormValues = z.infer<typeof companySchema>;

const OnboardingSetup: React.FC = () => {
  const [step, setStep] = useState(1);
  const { setCompany } = useCompanyStore();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
  } = useForm<CompanyFormValues>({
    resolver: zodResolver(companySchema),
    defaultValues: {
      invoiceNumberPrefix: 'INV',
      invoiceNumberFormat: 'sequential',
      defaultPaymentTerms: 30,
      address: {
        country: 'United States',
      },
    },
  });

  const onSubmit = async (data: CompanyFormValues) => {
    const defaultBrandColors: BrandColors = {
      primary: '#0284c7',
      headerBackground: '#0284c7',
      textColor: '#1f2937',
    };

    const company = {
      id: crypto.randomUUID(),
      ...data,
      brandColors: defaultBrandColors,
    };

    setCompany(company);
  };

  const totalSteps = 2;

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-blue-100 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-600 rounded-full mb-4">
            <FileText className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome to Invoice App
          </h1>
          <p className="text-gray-600">
            Let's get your company set up so you can start creating professional invoices
          </p>
        </div>

        <Card className="max-w-2xl mx-auto">
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900">
                Company Information
              </h2>
              <span className="text-sm text-gray-500">
                Step {step} of {totalSteps}
              </span>
            </div>

            {/* Progress bar */}
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${(step / totalSteps) * 100}%` }}
              />
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {step === 1 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-4"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Company Name"
                    {...register('name')}
                    error={errors.name?.message}
                    required
                    placeholder="Your Company Name"
                  />
                  <Input
                    label="Email"
                    type="email"
                    {...register('email')}
                    error={errors.email?.message}
                    placeholder="contact@company.com"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Phone"
                    {...register('phone')}
                    error={errors.phone?.message}
                    placeholder="+1 (555) 123-4567"
                  />
                  <Input
                    label="Website"
                    {...register('website')}
                    error={errors.website?.message}
                    placeholder="https://company.com"
                  />
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-medium text-gray-900">Address</h3>
                  <Input
                    label="Street Address"
                    {...register('address.street')}
                    error={errors.address?.street?.message}
                    required
                    placeholder="123 Business Street"
                  />

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Input
                      label="City"
                      {...register('address.city')}
                      error={errors.address?.city?.message}
                      required
                      placeholder="New York"
                    />
                    <Input
                      label="State/Province"
                      {...register('address.state')}
                      error={errors.address?.state?.message}
                      placeholder="NY"
                    />
                    <Input
                      label="Postal Code"
                      {...register('address.postalCode')}
                      error={errors.address?.postalCode?.message}
                      required
                      placeholder="10001"
                    />
                  </div>

                  <Input
                    label="Country"
                    {...register('address.country')}
                    error={errors.address?.country?.message}
                    required
                    placeholder="United States"
                  />
                </div>

                <div className="flex justify-end">
                  <Button
                    type="button"
                    onClick={() => setStep(2)}
                    icon={ArrowRight}
                    iconPosition="right"
                  >
                    Next
                  </Button>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-4"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Tax ID (Optional)"
                    {...register('taxId')}
                    error={errors.taxId?.message}
                    placeholder="12-3456789"
                  />
                  <Input
                    label="Invoice Number Prefix"
                    {...register('invoiceNumberPrefix')}
                    error={errors.invoiceNumberPrefix?.message}
                    required
                    placeholder="INV"
                    helperText="e.g., INV, INVOICE, etc."
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="form-label">Invoice Number Format</label>
                    <select
                      {...register('invoiceNumberFormat')}
                      className="form-input"
                    >
                      <option value="sequential">Sequential (INV0001, INV0002...)</option>
                      <option value="date-based">Date-based (INV20231201-001)</option>
                      <option value="custom">Custom</option>
                    </select>
                  </div>

                  <Input
                    label="Default Payment Terms (Days)"
                    type="number"
                    {...register('defaultPaymentTerms', { valueAsNumber: true })}
                    error={errors.defaultPaymentTerms?.message}
                    required
                    placeholder="30"
                    helperText="How many days clients have to pay"
                  />
                </div>

                <div className="space-y-4">
                  <Input
                    label="Default Invoice Notes (Optional)"
                    {...register('defaultNotes')}
                    error={errors.defaultNotes?.message}
                    placeholder="Thank you for your business!"
                  />

                  <div>
                    <label className="form-label">Default Terms & Conditions (Optional)</label>
                    <textarea
                      {...register('defaultTermsAndConditions')}
                      className="form-input h-24 resize-none"
                      placeholder="Payment is due within 30 days. Late payments may incur additional fees."
                    />
                    {errors.defaultTermsAndConditions && (
                      <p className="text-sm text-red-600 mt-1">
                        {errors.defaultTermsAndConditions.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex justify-between">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setStep(1)}
                  >
                    Back
                  </Button>
                  <Button
                    type="submit"
                    loading={isSubmitting}
                  >
                    Complete Setup
                  </Button>
                </div>
              </motion.div>
            )}
          </form>
        </Card>
      </motion.div>
    </div>
  );
};

export default OnboardingSetup;