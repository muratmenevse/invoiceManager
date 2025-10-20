import React, { useState } from 'react';
import { motion } from 'framer-motion';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import BrandingSettings from '../components/branding/BrandingSettings';
import { useCompanyStore } from '../store';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Save, Building, Palette, Bell, Shield } from 'lucide-react';

const companyUpdateSchema = z.object({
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

type CompanyUpdateValues = z.infer<typeof companyUpdateSchema>;

const Settings: React.FC = () => {
  const { company, updateCompany } = useCompanyStore();
  const [activeTab, setActiveTab] = useState('company');
  const [saving, setSaving] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<CompanyUpdateValues>({
    resolver: zodResolver(companyUpdateSchema),
    defaultValues: company ? {
      name: company.name,
      email: company.email || '',
      phone: company.phone || '',
      website: company.website || '',
      address: company.address,
      taxId: company.taxId || '',
      invoiceNumberPrefix: company.invoiceNumberPrefix,
      invoiceNumberFormat: company.invoiceNumberFormat,
      defaultPaymentTerms: company.defaultPaymentTerms,
      defaultNotes: company.defaultNotes || '',
      defaultTermsAndConditions: company.defaultTermsAndConditions || '',
    } : undefined,
  });

  const onSubmit = async (data: CompanyUpdateValues) => {
    setSaving(true);

    try {
      await new Promise(resolve => setTimeout(resolve, 500)); // Simulate API call
      updateCompany(data);
    } finally {
      setSaving(false);
    }
  };

  const handleBrandingSave = () => {
    // Branding is auto-saved through the store
    console.log('Branding saved');
  };

  if (!company) {
    return (
      <div className="flex items-center justify-center h-64">
        <Card>
          <Card.Content>
            <p className="text-gray-600">Please complete the onboarding process first.</p>
          </Card.Content>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-600">
          Manage your company information, branding, and application preferences
        </p>
      </div>

      <div className="bg-white rounded-lg border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6" aria-label="Tabs">
            {[
              { id: 'company', name: 'Company', icon: Building },
              { id: 'branding', name: 'Branding', icon: Palette },
              { id: 'notifications', name: 'Notifications', icon: Bell },
              { id: 'security', name: 'Security', icon: Shield },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200
                    ${activeTab === tab.id
                      ? 'border-primary-500 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }
                  `}
                >
                  <Icon className="h-5 w-5" />
                  <span>{tab.name}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'company' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Company Information
                </h3>
                <p className="text-sm text-gray-600 mb-6">
                  Update your company details that appear on invoices and documents
                </p>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Input
                    label="Company Name"
                    {...register('name')}
                    error={errors.name?.message}
                    required
                  />
                  <Input
                    label="Email"
                    type="email"
                    {...register('email')}
                    error={errors.email?.message}
                  />
                  <Input
                    label="Phone"
                    {...register('phone')}
                    error={errors.phone?.message}
                  />
                  <Input
                    label="Website"
                    {...register('website')}
                    error={errors.website?.message}
                  />
                </div>

                <div className="space-y-4">
                  <h4 className="text-md font-medium text-gray-900">Address</h4>
                  <Input
                    label="Street Address"
                    {...register('address.street')}
                    error={errors.address?.street?.message}
                    required
                  />
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Input
                      label="City"
                      {...register('address.city')}
                      error={errors.address?.city?.message}
                      required
                    />
                    <Input
                      label="State/Province"
                      {...register('address.state')}
                      error={errors.address?.state?.message}
                    />
                    <Input
                      label="Postal Code"
                      {...register('address.postalCode')}
                      error={errors.address?.postalCode?.message}
                      required
                    />
                  </div>
                  <Input
                    label="Country"
                    {...register('address.country')}
                    error={errors.address?.country?.message}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Input
                    label="Tax ID"
                    {...register('taxId')}
                    error={errors.taxId?.message}
                  />
                  <Input
                    label="Invoice Number Prefix"
                    {...register('invoiceNumberPrefix')}
                    error={errors.invoiceNumberPrefix?.message}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                  />
                </div>

                <div className="space-y-4">
                  <Input
                    label="Default Invoice Notes"
                    {...register('defaultNotes')}
                    error={errors.defaultNotes?.message}
                  />
                  <div>
                    <label className="form-label">Default Terms & Conditions</label>
                    <textarea
                      {...register('defaultTermsAndConditions')}
                      className="form-input h-24 resize-none"
                      placeholder="Enter your default terms and conditions"
                    />
                    {errors.defaultTermsAndConditions && (
                      <p className="text-sm text-red-600 mt-1">
                        {errors.defaultTermsAndConditions.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex justify-end pt-6 border-t border-gray-200">
                  <Button
                    type="submit"
                    loading={saving}
                    disabled={!isDirty}
                    icon={Save}
                  >
                    Save Changes
                  </Button>
                </div>
              </form>
            </motion.div>
          )}

          {activeTab === 'branding' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <BrandingSettings
                onSave={handleBrandingSave}
                showPreview={true}
              />
            </motion.div>
          )}

          {activeTab === 'notifications' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Notification Preferences
                </h3>
                <p className="text-sm text-gray-600 mb-6">
                  Choose how you'd like to be notified about invoice activities
                </p>
              </div>

              <Card>
                <Card.Content>
                  <p className="text-gray-600">Notification settings coming soon...</p>
                </Card.Content>
              </Card>
            </motion.div>
          )}

          {activeTab === 'security' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Security Settings
                </h3>
                <p className="text-sm text-gray-600 mb-6">
                  Manage your account security and data protection
                </p>
              </div>

              <Card>
                <Card.Content>
                  <p className="text-gray-600">Security settings coming soon...</p>
                </Card.Content>
              </Card>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Settings;