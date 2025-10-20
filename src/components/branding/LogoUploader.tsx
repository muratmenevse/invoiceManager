import React, { useCallback, useState } from 'react';
import { motion } from 'framer-motion';
import { Upload, X, Image as ImageIcon, Check } from 'lucide-react';
import Button from '../ui/Button';
import { convertImageToBase64, validateImageFile } from '../../utils';

interface LogoUploaderProps {
  currentLogo?: string;
  onLogoChange: (logo: string | null) => void;
  disabled?: boolean;
  className?: string;
}

const LogoUploader: React.FC<LogoUploaderProps> = ({
  currentLogo,
  onLogoChange,
  disabled = false,
  className = '',
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string>('');

  const handleFile = useCallback(async (file: File) => {
    setError('');
    setUploading(true);

    try {
      // Validate file
      const validation = validateImageFile(file);
      if (!validation.valid) {
        setError(validation.error || 'Invalid file');
        return;
      }

      // Convert to base64
      const base64 = await convertImageToBase64(file);
      onLogoChange(base64);
    } catch (err) {
      setError('Failed to upload image. Please try again.');
    } finally {
      setUploading(false);
    }
  }, [onLogoChange]);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (disabled) return;

    const files = e.dataTransfer.files;
    if (files && files[0]) {
      handleFile(files[0]);
    }
  }, [disabled, handleFile]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (disabled) return;

    const files = e.target.files;
    if (files && files[0]) {
      handleFile(files[0]);
    }
  }, [disabled, handleFile]);

  const removeLogo = useCallback(() => {
    onLogoChange(null);
    setError('');
  }, [onLogoChange]);

  return (
    <div className={`space-y-4 ${className}`}>
      <div className="flex items-center justify-between">
        <label className="form-label">Company Logo</label>
        {currentLogo && (
          <Button
            variant="ghost"
            size="sm"
            onClick={removeLogo}
            disabled={disabled}
            icon={X}
          >
            Remove
          </Button>
        )}
      </div>

      {currentLogo ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative"
        >
          <div className="border-2 border-gray-200 rounded-lg p-4 bg-gray-50">
            <div className="flex items-center space-x-4">
              <div className="h-16 w-16 flex-shrink-0 rounded-lg overflow-hidden bg-white border border-gray-200">
                <img
                  src={currentLogo}
                  alt="Company logo"
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2">
                  <Check className="h-5 w-5 text-green-500" />
                  <p className="text-sm font-medium text-gray-900">Logo uploaded</p>
                </div>
                <p className="text-sm text-gray-500">
                  Your logo will appear on all invoices and documents
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                disabled={disabled}
                onClick={() => document.getElementById('logo-input')?.click()}
              >
                Change
              </Button>
            </div>
          </div>
        </motion.div>
      ) : (
        <div
          className={`
            relative border-2 border-dashed rounded-lg p-8 text-center transition-all duration-200
            ${dragActive
              ? 'border-primary-400 bg-primary-50'
              : 'border-gray-300 hover:border-gray-400'
            }
            ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          `}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => !disabled && document.getElementById('logo-input')?.click()}
        >
          <div className="space-y-4">
            <div className="mx-auto h-12 w-12 text-gray-400">
              {uploading ? (
                <div className="animate-spin rounded-full h-12 w-12 border-2 border-gray-300 border-t-primary-600" />
              ) : (
                <ImageIcon className="h-12 w-12" />
              )}
            </div>

            <div>
              <p className="text-lg font-medium text-gray-900">
                {dragActive ? 'Drop your logo here' : 'Upload company logo'}
              </p>
              <p className="text-sm text-gray-500 mt-1">
                Drag and drop or click to browse
              </p>
              <p className="text-xs text-gray-400 mt-2">
                PNG, JPG, GIF or WebP up to 5MB
              </p>
            </div>

            {!dragActive && (
              <Button
                variant="outline"
                size="sm"
                disabled={disabled || uploading}
                icon={Upload}
              >
                Choose File
              </Button>
            )}
          </div>
        </div>
      )}

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-3 bg-red-50 border border-red-200 rounded-lg"
        >
          <p className="text-sm text-red-600">{error}</p>
        </motion.div>
      )}

      <input
        id="logo-input"
        type="file"
        accept="image/*"
        onChange={handleInputChange}
        className="hidden"
        disabled={disabled}
      />

      <div className="text-xs text-gray-500">
        <p>• Recommended size: 200x200px or larger</p>
        <p>• Logo will be automatically resized to fit</p>
        <p>• Transparent backgrounds work best</p>
      </div>
    </div>
  );
};

export default LogoUploader;