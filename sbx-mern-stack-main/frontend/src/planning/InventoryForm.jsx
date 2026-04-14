import React, { useState } from 'react';
import {
  CustomInput,
  CustomDatePicker,
  CustomSelect,
  CustomCheckboxGroup,
  CustomFileUpload,
  CustomTextarea,
  FormSection,
} from '../components';

const InventoryForm = () => {
  const [formData, setFormData] = useState({
    sku: '',
    itemName: '',
    unit: '',
    currency: 'INR',
    manufacturer: '',
    manufacturerPart: '',
    vendor: '',
    vendorPart: '',
    poNo: '',
    poDate: '',
    manufacturingDate: '',
    averageLeadTime: '',
    productType: '',
    projectTag: '',
    reorderPoint: '',
    reorderQty: '',
    stock: '',
    unitPrice: '',
    paymentMethod: '',
    transactionDetails: '',
    productCategory: [],
    description: '',
    specification: '',
    location: '',
    itemImage: null,
  });

  const handleInputChange = (field, value) => {
    setFormData({
      ...formData,
      [field]: value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Inventory Form Data:', formData);
    alert('Inventory form submitted! Check console for details.');
  };

  const categoryOptions = [
    { value: 'electronics', label: 'Electronics' },
    { value: 'mechanical', label: 'Mechanical' },
    { value: 'software', label: 'Software' },
    { value: 'other', label: 'Other' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-[100vw] sm:max-w-[98vw] md:max-w-4xl lg:max-w-5xl xl:max-w-6xl mx-auto">
        <h1 className="font-bold text-gray-800 mb-8" style={{ fontSize: '1.5rem' }}>Inventory Management</h1>

        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-lg p-8">
          {/* Basic Information */}
          <FormSection title="Basic Information">
            <CustomInput
              label="SKU"
              placeholder="Enter SKU"
              value={formData.sku}
              onChange={(e) => handleInputChange('sku', e.target.value)}
              required
            />
            <CustomInput
              label="Item Name"
              placeholder="Enter item name"
              value={formData.itemName}
              onChange={(e) => handleInputChange('itemName', e.target.value)}
              required
            />
            <CustomInput
              label="Unit"
              placeholder="e.g., PCS"
              value={formData.unit}
              onChange={(e) => handleInputChange('unit', e.target.value)}
            />
            <CustomSelect
              label="Currency"
              options={[
                { value: 'INR', label: 'Indian Rupee (INR)' },
                { value: 'USD', label: 'US Dollar (USD)' },
              ]}
              value={formData.currency}
              onChange={(e) => handleInputChange('currency', e.target.value)}
            />
          </FormSection>

          {/* Manufacturer & Vendor */}
          <FormSection title="Manufacturer & Vendor">
            <CustomInput
              label="Manufacturer"
              placeholder="Enter manufacturer name"
              value={formData.manufacturer}
              onChange={(e) => handleInputChange('manufacturer', e.target.value)}
            />
            <CustomInput
              label="Manufacturer Part#"
              placeholder="Enter part number"
              value={formData.manufacturerPart}
              onChange={(e) => handleInputChange('manufacturerPart', e.target.value)}
            />
            <CustomInput
              label="Vendor"
              placeholder="Enter vendor name"
              value={formData.vendor}
              onChange={(e) => handleInputChange('vendor', e.target.value)}
            />
            <CustomInput
              label="Vendor Part#"
              placeholder="Enter part number"
              value={formData.vendorPart}
              onChange={(e) => handleInputChange('vendorPart', e.target.value)}
            />
          </FormSection>

          {/* Purchase & Date Information */}
          <FormSection title="Purchase & Date Information">
            <CustomInput
              label="PO No"
              placeholder="Enter PO number"
              value={formData.poNo}
              onChange={(e) => handleInputChange('poNo', e.target.value)}
            />
            <CustomDatePicker
              label="PO Date"
              value={formData.poDate}
              onChange={(e) => handleInputChange('poDate', e.target.value)}
            />
            <CustomDatePicker
              label="Manufacturing Date"
              value={formData.manufacturingDate}
              onChange={(e) => handleInputChange('manufacturingDate', e.target.value)}
            />
            <CustomInput
              label="Average Lead Time"
              placeholder="e.g., 30 days"
              value={formData.averageLeadTime}
              onChange={(e) => handleInputChange('averageLeadTime', e.target.value)}
            />
          </FormSection>

          {/* Product Details */}
          <FormSection title="Product Details">
            <CustomInput
              label="Product Type"
              placeholder="Enter product type"
              value={formData.productType}
              onChange={(e) => handleInputChange('productType', e.target.value)}
            />
            <CustomInput
              label="Project Tag (e.g., HBT, CBT, RBT)"
              placeholder="Enter project tag"
              value={formData.projectTag}
              onChange={(e) => handleInputChange('projectTag', e.target.value)}
            />
            <CustomInput
              label="Reorder Point"
              type="number"
              placeholder="Enter reorder point"
              value={formData.reorderPoint}
              onChange={(e) => handleInputChange('reorderPoint', e.target.value)}
            />
            <CustomInput
              label="Reorder Qty"
              type="number"
              placeholder="Enter reorder quantity"
              value={formData.reorderQty}
              onChange={(e) => handleInputChange('reorderQty', e.target.value)}
            />
            <CustomInput
              label="Stock"
              type="number"
              placeholder="Enter stock quantity"
              value={formData.stock}
              onChange={(e) => handleInputChange('stock', e.target.value)}
            />
            <CustomInput
              label="Unit Price"
              type="number"
              placeholder="Enter unit price"
              value={formData.unitPrice}
              onChange={(e) => handleInputChange('unitPrice', e.target.value)}
            />
          </FormSection>

          {/* Payment & Transaction */}
          <FormSection title="Payment & Transaction">
            <CustomSelect
              label="Payment Method"
              options={[
                { value: 'cash', label: 'Cash' },
                { value: 'cheque', label: 'Cheque' },
                { value: 'bank', label: 'Bank Transfer' },
                { value: 'online', label: 'Online Payment' },
              ]}
              value={formData.paymentMethod}
              onChange={(e) => handleInputChange('paymentMethod', e.target.value)}
            />
            <div className="md:col-span-2 lg:col-span-3">
              <CustomTextarea
                label="Transaction Details"
                placeholder="Enter transaction details"
                value={formData.transactionDetails}
                onChange={(e) =>
                  handleInputChange('transactionDetails', e.target.value)
                }
                rows={3}
              />
            </div>
          </FormSection>

          {/* Product Category */}
          <FormSection title="Product Category" className="md:col-span-2 lg:col-span-3">
            <div className="md:col-span-2 lg:col-span-3">
              <CustomCheckboxGroup
                label="Select Categories"
                options={categoryOptions}
                value={formData.productCategory}
                onChange={(value) => handleInputChange('productCategory', value)}
              />
            </div>
          </FormSection>

          {/* Additional Information */}
          <FormSection title="Additional Information">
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
                label="Specification"
                placeholder="Enter specification"
                value={formData.specification}
                onChange={(e) => handleInputChange('specification', e.target.value)}
                rows={3}
              />
            </div>


 <div className="md:col-span-2 lg:col-span-3">
              <CustomTextarea
                label="Location"
                placeholder="Enter storage location"
                value={formData.specification}
                  onChange={(e) => handleInputChange('location', e.target.value)}
                rows={3}
              />
            </div>


            
          
            <div className="md:col-span-2 lg:col-span-3">
              <CustomFileUpload
                label="Item Image"
                value={formData.itemImage}
                onChange={(file) => handleInputChange('itemImage', file)}
                accept="image/*"
              />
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

export default InventoryForm;
