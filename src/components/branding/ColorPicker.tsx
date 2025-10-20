import React, { useState } from 'react';
import { HexColorPicker } from 'react-colorful';
import { motion, AnimatePresence } from 'framer-motion';
import { Palette, Check, RotateCcw } from 'lucide-react';
import Button from '../ui/Button';
import { isColorLight } from '../../utils';

interface ColorPickerProps {
  label: string;
  color: string;
  onChange: (color: string) => void;
  disabled?: boolean;
  presetColors?: string[];
  showPresets?: boolean;
  className?: string;
}

const DEFAULT_PRESETS = [
  '#0284c7', // Primary blue
  '#059669', // Green
  '#dc2626', // Red
  '#d97706', // Orange
  '#7c3aed', // Purple
  '#db2777', // Pink
  '#374151', // Gray
  '#1f2937', // Dark gray
];

const ColorPicker: React.FC<ColorPickerProps> = ({
  label,
  color,
  onChange,
  disabled = false,
  presetColors = DEFAULT_PRESETS,
  showPresets = true,
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [tempColor, setTempColor] = useState(color);

  const handleApply = () => {
    onChange(tempColor);
    setIsOpen(false);
  };

  const handleCancel = () => {
    setTempColor(color);
    setIsOpen(false);
  };

  const handlePresetClick = (presetColor: string) => {
    setTempColor(presetColor);
    onChange(presetColor);
    setIsOpen(false);
  };

  const resetToDefault = () => {
    const defaultColor = '#0284c7';
    setTempColor(defaultColor);
    onChange(defaultColor);
  };

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex items-center justify-between">
        <label className="form-label">{label}</label>
        <Button
          variant="ghost"
          size="sm"
          onClick={resetToDefault}
          disabled={disabled}
          icon={RotateCcw}
        >
          Reset
        </Button>
      </div>

      <div className="relative">
        <button
          type="button"
          onClick={() => !disabled && setIsOpen(!isOpen)}
          disabled={disabled}
          className={`
            w-full h-12 rounded-lg border-2 border-gray-300 focus:border-primary-500 focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 focus:outline-none transition-all duration-200 flex items-center justify-between px-4
            ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:border-gray-400 cursor-pointer'}
          `}
          style={{ backgroundColor: color }}
        >
          <div className="flex items-center space-x-3">
            <div
              className="w-6 h-6 rounded border border-gray-300"
              style={{ backgroundColor: color }}
            />
            <span
              className={`font-medium ${
                isColorLight(color) ? 'text-gray-900' : 'text-white'
              }`}
            >
              {color.toUpperCase()}
            </span>
          </div>
          <Palette
            className={`h-5 w-5 ${
              isColorLight(color) ? 'text-gray-600' : 'text-white'
            }`}
          />
        </button>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="absolute top-full left-0 z-50 mt-2 p-4 bg-white rounded-lg shadow-lg border border-gray-200 min-w-[280px]"
            >
              <div className="space-y-4">
                {/* Color Picker */}
                <div>
                  <HexColorPicker
                    color={tempColor}
                    onChange={setTempColor}
                    className="!w-full"
                  />
                </div>

                {/* Color Input */}
                <div>
                  <input
                    type="text"
                    value={tempColor}
                    onChange={(e) => setTempColor(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm font-mono focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                    placeholder="#000000"
                  />
                </div>

                {/* Preset Colors */}
                {showPresets && (
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-2">
                      Quick Colors
                    </p>
                    <div className="grid grid-cols-4 gap-2">
                      {presetColors.map((presetColor) => (
                        <button
                          key={presetColor}
                          type="button"
                          onClick={() => handlePresetClick(presetColor)}
                          className={`
                            w-8 h-8 rounded border-2 transition-all duration-200 flex items-center justify-center
                            ${tempColor === presetColor
                              ? 'border-gray-900 scale-110'
                              : 'border-gray-300 hover:border-gray-400 hover:scale-105'
                            }
                          `}
                          style={{ backgroundColor: presetColor }}
                        >
                          {tempColor === presetColor && (
                            <Check
                              className={`h-4 w-4 ${
                                isColorLight(presetColor) ? 'text-gray-900' : 'text-white'
                              }`}
                            />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex justify-between space-x-2 pt-2 border-t border-gray-200">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleCancel}
                  >
                    Cancel
                  </Button>
                  <Button
                    size="sm"
                    onClick={handleApply}
                  >
                    Apply
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Preview */}
      <div className="flex items-center space-x-2 text-sm text-gray-600">
        <span>Preview:</span>
        <div
          className="w-6 h-4 rounded border border-gray-300"
          style={{ backgroundColor: color }}
        />
        <span className="font-mono">{color}</span>
      </div>
    </div>
  );
};

export default ColorPicker;