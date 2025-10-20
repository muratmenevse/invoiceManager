import React, { useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, GripVertical } from 'lucide-react';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { formatCurrency, calculateLineItemAmount, calculateLineItemTax } from '../../utils';
import type { LineItem } from '../../types';

interface LineItemEditorProps {
  items: Omit<LineItem, 'id' | 'amount' | 'taxAmount'>[];
  onChange: (items: Omit<LineItem, 'id' | 'amount' | 'taxAmount'>[]) => void;
  currency?: string;
  defaultTaxRate?: number;
  disabled?: boolean;
}

const LineItemEditor: React.FC<LineItemEditorProps> = ({
  items,
  onChange,
  currency = 'USD',
  defaultTaxRate = 0,
  disabled = false,
}) => {
  const addLineItem = useCallback(() => {
    const newItem = {
      description: '',
      quantity: 1,
      unit: 'hours',
      rate: 0,
      taxRate: defaultTaxRate,
    };
    onChange([...items, newItem]);
  }, [items, onChange, defaultTaxRate]);

  const removeLineItem = useCallback((index: number) => {
    onChange(items.filter((_, i) => i !== index));
  }, [items, onChange]);

  const updateLineItem = useCallback((index: number, field: string, value: string | number) => {
    const updatedItems = items.map((item, i) => {
      if (i === index) {
        return { ...item, [field]: value };
      }
      return item;
    });
    onChange(updatedItems);
  }, [items, onChange]);

  // Add initial item if none exist
  useEffect(() => {
    if (items.length === 0) {
      addLineItem();
    }
  }, [items.length, addLineItem]);

  const calculateAmount = (quantity: number, rate: number) => {
    return calculateLineItemAmount(quantity, rate);
  };

  const calculateTax = (amount: number, taxRate: number) => {
    return calculateLineItemTax(amount, taxRate);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium text-gray-900">Line Items</h3>
        <Button
          variant="outline"
          size="sm"
          icon={Plus}
          onClick={addLineItem}
          disabled={disabled}
        >
          Add Item
        </Button>
      </div>

      <div className="space-y-4">
        {/* Header */}
        <div className="grid grid-cols-12 gap-4 text-sm font-medium text-gray-700 border-b border-gray-200 pb-2">
          <div className="col-span-4">Description</div>
          <div className="col-span-1">Qty</div>
          <div className="col-span-2">Unit</div>
          <div className="col-span-2">Rate</div>
          <div className="col-span-1">Tax %</div>
          <div className="col-span-2 text-right">Amount</div>
        </div>

        <AnimatePresence>
          {items.map((item, index) => {
            const amount = calculateAmount(item.quantity, item.rate);
            const taxAmount = calculateTax(amount, item.taxRate || 0);
            const totalAmount = amount + taxAmount;

            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="grid grid-cols-12 gap-4 items-start p-4 bg-gray-50 rounded-lg"
              >
                {/* Drag Handle */}
                <div className="flex items-center">
                  <GripVertical className="h-4 w-4 text-gray-400 cursor-grab" />
                </div>

                {/* Description */}
                <div className="col-span-3">
                  <Input
                    placeholder="Service or product description"
                    value={item.description}
                    onChange={(e) => updateLineItem(index, 'description', e.target.value)}
                    disabled={disabled}
                  />
                </div>

                {/* Quantity */}
                <div className="col-span-1">
                  <Input
                    type="number"
                    placeholder="1"
                    value={item.quantity || ''}
                    onChange={(e) => updateLineItem(index, 'quantity', parseFloat(e.target.value) || 0)}
                    disabled={disabled}
                    min="0"
                    step="0.01"
                  />
                </div>

                {/* Unit */}
                <div className="col-span-2">
                  <select
                    value={item.unit}
                    onChange={(e) => updateLineItem(index, 'unit', e.target.value)}
                    disabled={disabled}
                    className="form-input"
                  >
                    <option value="hours">Hours</option>
                    <option value="days">Days</option>
                    <option value="pieces">Pieces</option>
                    <option value="items">Items</option>
                    <option value="pages">Pages</option>
                    <option value="projects">Projects</option>
                    <option value="months">Months</option>
                    <option value="years">Years</option>
                    <option value="units">Units</option>
                    <option value="custom">Custom</option>
                  </select>
                </div>

                {/* Rate */}
                <div className="col-span-2">
                  <Input
                    type="number"
                    placeholder="0.00"
                    value={item.rate || ''}
                    onChange={(e) => updateLineItem(index, 'rate', parseFloat(e.target.value) || 0)}
                    disabled={disabled}
                    min="0"
                    step="0.01"
                  />
                </div>

                {/* Tax Rate */}
                <div className="col-span-1">
                  <Input
                    type="number"
                    placeholder="0"
                    value={item.taxRate || ''}
                    onChange={(e) => updateLineItem(index, 'taxRate', parseFloat(e.target.value) || 0)}
                    disabled={disabled}
                    min="0"
                    max="100"
                    step="0.01"
                  />
                </div>

                {/* Amount */}
                <div className="col-span-1 text-right">
                  <div className="py-2.5 px-3 text-sm">
                    <div className="font-medium text-gray-900">
                      {formatCurrency(totalAmount, currency)}
                    </div>
                    {taxAmount > 0 && (
                      <div className="text-xs text-gray-500">
                        Tax: {formatCurrency(taxAmount, currency)}
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="col-span-1 flex justify-end">
                  <Button
                    variant="ghost"
                    size="sm"
                    icon={Trash2}
                    onClick={() => removeLineItem(index)}
                    disabled={disabled || items.length === 1}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  />
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {/* Add Item Button */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex justify-center"
        >
          <Button
            variant="outline"
            onClick={addLineItem}
            disabled={disabled}
            icon={Plus}
            className="border-dashed"
          >
            Add Another Item
          </Button>
        </motion.div>
      </div>

      {/* Summary */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <div className="text-sm text-gray-600 space-y-1">
          <div className="flex justify-between">
            <span>Items:</span>
            <span>{items.length}</span>
          </div>
          <div className="flex justify-between">
            <span>Subtotal:</span>
            <span>{formatCurrency(
              items.reduce((sum, item) => sum + calculateAmount(item.quantity, item.rate), 0),
              currency
            )}</span>
          </div>
          <div className="flex justify-between">
            <span>Tax:</span>
            <span>{formatCurrency(
              items.reduce((sum, item) => {
                const amount = calculateAmount(item.quantity, item.rate);
                return sum + calculateTax(amount, item.taxRate || 0);
              }, 0),
              currency
            )}</span>
          </div>
          <div className="flex justify-between font-medium text-gray-900 pt-1 border-t border-gray-200">
            <span>Total:</span>
            <span>{formatCurrency(
              items.reduce((sum, item) => {
                const amount = calculateAmount(item.quantity, item.rate);
                const taxAmount = calculateTax(amount, item.taxRate || 0);
                return sum + amount + taxAmount;
              }, 0),
              currency
            )}</span>
          </div>
        </div>
      </div>

      {/* Help Text */}
      <div className="text-xs text-gray-500">
        <p>• Add multiple line items to build your invoice</p>
        <p>• Tax rates are applied per line item</p>
        <p>• Use custom units for specialized billing</p>
      </div>
    </div>
  );
};

export default LineItemEditor;