import React, { useState } from 'react';
import {
  CustomInput,
  CustomDatePicker,
  CustomSelect,
  CustomCheckbox,
  CustomTextarea,
  CustomTable,
  FormSection,
} from '../components';

const PurchaseForm = () => {
  const [formData, setFormData] = useState({
    poNo: '',
    poDate: '',
    poType: 'Domestic',
    currency: 'INR',
    vendor: '',
    refNo: '',
    costCenter: '',
    projectTag: '',
    businessHead: false,
    purchaseManager: false,
    shippingAddress: '',
    description: '',
    termsConditions: '',
    items: [
      { particulars: '', hsnCode: '', unit: '', rate: '', amount: '' },
    ],
  });

  const handleInputChange = (field, value) => {
    setFormData({
      ...formData,
      [field]: value,
    });
  };

  const handleItemChange = (index, field, value) => {
    const updatedItems = [...formData.items];
    updatedItems[index] = { ...updatedItems[index], [field]: value };
    setFormData({ ...formData, items: updatedItems });
  };

  const handleAddItem = () => {
    setFormData({
      ...formData,
      items: [
        ...formData.items,
        { particulars: '', hsnCode: '', unit: '', rate: '', amount: '' },
      ],
    });
  };

  const handleDeleteItem = (index) => {
    setFormData({
      ...formData,
      items: formData.items.filter((_, i) => i !== index),
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Purchase Form Data:', formData);
    alert('Purchase form submitted! Check console for details.');
  };

  const itemColumns = [
    { key: 'particulars', label: 'Particulars' },
    { key: 'hsnCode', label: 'HSN Code' },
    { key: 'unit', label: 'Unit' },
    { key: 'rate', label: 'Rate' },
    { key: 'amount', label: 'Amount' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-[100vw] sm:max-w-[98vw] md:max-w-4xl lg:max-w-5xl xl:max-w-6xl mx-auto">
        <h1 className="font-bold text-gray-800 mb-8" style={{ fontSize: '1.5rem' }}>Purchase Order</h1>

        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-lg p-8">
          {/* PO Details */}
          <FormSection title="Purchase Order Details">
            <CustomInput
              label="PO No"
              placeholder="Enter PO number"
              value={formData.poNo}
              onChange={(e) => handleInputChange('poNo', e.target.value)}
              required
            />
            <CustomDatePicker
              label="PO Date"
              value={formData.poDate}
              onChange={(e) => handleInputChange('poDate', e.target.value)}
              required
            />
            <CustomSelect
              label="PO Type"
              options={[
                { value: 'Domestic', label: 'Domestic' },
                { value: 'International', label: 'International' },
              ]}
              value={formData.poType}
              onChange={(e) => handleInputChange('poType', e.target.value)}
            />
            <CustomSelect
              label="Currency"
              options={[
                { value: 'INR', label: 'Indian Rupee (INR)' },
                { value: 'USD', label: 'US Dollar (USD)' },
                { value: 'EUR', label: 'Euro (EUR)' },
              ]}
              value={formData.currency}
              onChange={(e) => handleInputChange('currency', e.target.value)}
            />
            <CustomInput
              label="Vendor"
              placeholder="Enter vendor name"
              value={formData.vendor}
              onChange={(e) => handleInputChange('vendor', e.target.value)}
            />
            <CustomInput
              label="Ref No"
              placeholder="Enter reference number"
              value={formData.refNo}
              onChange={(e) => handleInputChange('refNo', e.target.value)}
            />
            <CustomInput
              label="Cost Center"
              placeholder="Enter cost center"
              value={formData.costCenter}
              onChange={(e) => handleInputChange('costCenter', e.target.value)}
            />
            <CustomInput
              label="Project Tag"
              placeholder="Enter project tag"
              value={formData.projectTag}
              onChange={(e) => handleInputChange('projectTag', e.target.value)}
            />
          </FormSection>

          {/* Signatures */}
          <FormSection title="Signatures">
            <div className="md:col-span-2 lg:col-span-3 w-full">
              <label className="block text-xs font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                Approvals Required
              </label>
              <div className="flex flex-wrap gap-4 w-full">
                <div className="flex items-center border border-gray-300 rounded px-3 py-2 hover:border-purple-500 cursor-pointer transition-colors flex-1 min-w-fit">
                  <input
                    type="checkbox"
                    id="businessHead"
                    checked={formData.businessHead}
                    onChange={(e) => handleInputChange('businessHead', e.target.checked)}
                    className="w-4 h-4 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-purple-500 accent-purple-600 cursor-pointer"
                  />
                  <label htmlFor="businessHead" className="ml-2.5 text-sm text-gray-700 cursor-pointer whitespace-nowrap">
                    Business Head
                  </label>
                </div>
                <div className="flex items-center border border-gray-300 rounded px-3 py-2 hover:border-purple-500 cursor-pointer transition-colors flex-1 min-w-fit">
                  <input
                    type="checkbox"
                    id="purchaseManager"
                    checked={formData.purchaseManager}
                    onChange={(e) => handleInputChange('purchaseManager', e.target.checked)}
                    className="w-4 h-4 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-purple-500 accent-purple-600 cursor-pointer"
                  />
                  <label htmlFor="purchaseManager" className="ml-2.5 text-sm text-gray-700 cursor-pointer whitespace-nowrap">
                    Purchase Manager
                  </label>
                </div>
              </div>
            </div>
          </FormSection>

          {/* Shipping & Terms */}
          <FormSection title="Shipping & Terms">
            <CustomSelect
              label="Shipping Address"
              options={[
                { value: 'address1', label: 'Address 1' },
                { value: 'address2', label: 'Address 2' },
              ]}
              value={formData.shippingAddress}
              onChange={(e) => handleInputChange('shippingAddress', e.target.value)}
            />
            <div className="md:col-span-2 lg:col-span-3">
              <CustomTextarea
                label="Description"
                placeholder="Enter description"
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                rows={3}
              />
            </div>
            <div className="md:col-span-2 lg:col-span-3">
              <CustomTextarea
                label="Terms & Conditions"
                placeholder="Enter terms and conditions"
                value={formData.termsConditions}
                onChange={(e) => handleInputChange('termsConditions', e.target.value)}
                rows={3}
              />
            </div>
          </FormSection>

          {/* Items Table */}
          <FormSection title="Items" className="md:col-span-2 lg:col-span-3">
            <div className="md:col-span-2 lg:col-span-3">
              <div className="space-y-4">
                {formData.items.map((item, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      <CustomInput
                        label="Particulars"
                        placeholder="Enter particulars"
                        value={item.particulars}
                        onChange={(e) =>
                          handleItemChange(index, 'particulars', e.target.value)
                        }
                      />
                      <CustomInput
                        label="HSN Code"
                        placeholder="Enter HSN code"
                        value={item.hsnCode}
                        onChange={(e) =>
                          handleItemChange(index, 'hsnCode', e.target.value)
                        }
                      />
                      <CustomInput
                        label="Unit"
                        placeholder="Enter unit"
                        value={item.unit}
                        onChange={(e) =>
                          handleItemChange(index, 'unit', e.target.value)
                        }
                      />
                      <CustomInput
                        label="Rate"
                        type="number"
                        placeholder="Enter rate"
                        value={item.rate}
                        onChange={(e) =>
                          handleItemChange(index, 'rate', e.target.value)
                        }
                      />
                      <CustomInput
                        label="Amount"
                        type="number"
                        placeholder="Enter amount"
                        value={item.amount}
                        onChange={(e) =>
                          handleItemChange(index, 'amount', e.target.value)
                        }
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteItem(index)}
                      className="text-red-500 hover:text-red-700 font-medium"
                    >
                      Delete Item
                    </button>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={handleAddItem}
                className="mt-4 px-4 py-2 text-white rounded-lg hover:opacity-90 font-medium"
                style={{ backgroundColor: '#4a42d6' }}
              >
                + Add Item
              </button>
            </div>
          </FormSection>

          {/* Submit Button */}
          <div className="flex gap-4 mt-8">
            <button
              type="submit"
              className="px-6 py-3 text-white rounded-lg hover:opacity-90 font-semibold transition-colors"
              style={{ backgroundColor: '#4a42d6' }}
            >
              Submit
            </button>
            <button
              type="reset"
              className="px-6 py-3 rounded-lg hover:opacity-90 font-semibold transition-colors"
              style={{ backgroundColor: '#f2f3f5', color: '#4a42d6' }}
            >
              Reset
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PurchaseForm;
