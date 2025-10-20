import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Save, Eye, FileText } from 'lucide-react';
import Button from '../ui/Button';
import Card from '../ui/Card';
import LogoUploader from './LogoUploader';
import ColorPicker from './ColorPicker';
import { useCompanyStore } from '../../store';
import type { BrandColors } from '../../types';

interface BrandingSettingsProps {
  onSave?: () => void;
  showPreview?: boolean;
  className?: string;
}

const BrandingSettings: React.FC<BrandingSettingsProps> = ({
  onSave,
  showPreview = true,
  className = '',
}) => {
  const { company, updateBrandColors, setLogo } = useCompanyStore();
  const [saving, setSaving] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);

  if (!company) {
    return (
      <Card>
        <p className="text-gray-600">Please set up your company information first.</p>
      </Card>
    );
  }

  const [brandColors, setBrandColors] = useState<BrandColors>(company.brandColors);

  const handleColorChange = (colorType: keyof BrandColors, color: string) => {
    const newColors = { ...brandColors, [colorType]: color };
    setBrandColors(newColors);
    updateBrandColors(newColors);
  };

  const handleLogoChange = (logo: string | null) => {
    setLogo(logo || '');
  };

  const handleSave = async () => {
    setSaving(true);

    try {
      // Colors are already saved via updateBrandColors in handleColorChange
      // Logo is already saved via setLogo in handleLogoChange

      // Simulate save delay for better UX
      await new Promise(resolve => setTimeout(resolve, 500));

      onSave?.();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={`space-y-6 ${className}`}>
      <Card>
        <Card.Header>
          <Card.Title>Brand Customization</Card.Title>
          <Card.Description>
            Customize your company's branding to make your invoices look professional and on-brand
          </Card.Description>
        </Card.Header>

        <Card.Content>
          <div className="space-y-8">
            {/* Logo Upload */}
            <LogoUploader
              currentLogo={company.logo}
              onLogoChange={handleLogoChange}
            />

            {/* Color Customization */}
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Brand Colors</h3>
                <p className="text-sm text-gray-600 mb-6">
                  Choose colors that match your brand. These will be used throughout your invoices and documents.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <ColorPicker
                  label="Primary Color"
                  color={brandColors.primary}
                  onChange={(color) => handleColorChange('primary', color)}
                />

                <ColorPicker
                  label="Header Background"
                  color={brandColors.headerBackground}
                  onChange={(color) => handleColorChange('headerBackground', color)}
                />

                <ColorPicker
                  label="Text Color"
                  color={brandColors.textColor}
                  onChange={(color) => handleColorChange('textColor', color)}
                />

                <ColorPicker
                  label="Accent Color (Optional)"
                  color={brandColors.accent || '#6b7280'}
                  onChange={(color) => handleColorChange('accent', color)}
                />
              </div>
            </div>
          </div>
        </Card.Content>

        <Card.Footer>
          <div className="flex items-center justify-between w-full">
            {showPreview && (
              <Button
                variant="outline"
                icon={Eye}
                onClick={() => setShowPreviewModal(true)}
              >
                Preview Invoice
              </Button>
            )}
            <Button
              icon={Save}
              onClick={handleSave}
              loading={saving}
            >
              Save Branding
            </Button>
          </div>
        </Card.Footer>
      </Card>

      {/* Live Preview */}
      {showPreview && (
        <Card>
          <Card.Header>
            <Card.Title>Live Preview</Card.Title>
            <Card.Description>
              See how your branding will look on invoices
            </Card.Description>
          </Card.Header>

          <Card.Content>
            <motion.div
              key={JSON.stringify(brandColors) + company.logo}
              initial={{ opacity: 0.7 }}
              animate={{ opacity: 1 }}
              className="border border-gray-200 rounded-lg overflow-hidden bg-white"
            >
              {/* Invoice Header Preview */}
              <div
                className="p-6 text-white"
                style={{ backgroundColor: brandColors.headerBackground }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    {company.logo && (
                      <div className="h-12 w-12 bg-white rounded-lg p-2">
                        <img
                          src={company.logo}
                          alt={company.name}
                          className="h-full w-full object-contain"
                        />
                      </div>
                    )}
                    <div>
                      <h3 className="text-xl font-bold">{company.name}</h3>
                      <p className="text-sm opacity-90">Invoice #INV-001</p>
                    </div>
                  </div>
                  <FileText className="h-8 w-8 opacity-80" />
                </div>
              </div>

              {/* Invoice Body Preview */}
              <div className="p-6 space-y-4">
                <div className="flex justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Bill To:</p>
                    <p className="font-medium" style={{ color: brandColors.textColor }}>
                      Sample Client Name
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600">Amount Due:</p>
                    <p className="text-2xl font-bold" style={{ color: brandColors.primary }}>
                      $1,250.00
                    </p>
                  </div>
                </div>

                <div className="border-t border-gray-200 pt-4">
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span style={{ color: brandColors.textColor }}>Web Design Services</span>
                    <span
                      className="font-medium"
                      style={{ color: brandColors.accent || brandColors.primary }}
                    >
                      $1,250.00
                    </span>
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  <div
                    className="px-4 py-2 rounded-lg text-white text-sm font-medium"
                    style={{ backgroundColor: brandColors.primary }}
                  >
                    View Full Invoice
                  </div>
                </div>
              </div>
            </motion.div>
          </Card.Content>
        </Card>
      )}
    </div>
  );
};

export default BrandingSettings;