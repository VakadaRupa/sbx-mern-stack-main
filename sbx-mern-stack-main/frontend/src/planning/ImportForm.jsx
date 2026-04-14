import React, { useState } from 'react';
import {
  CustomInput,
  CustomDatePicker,
  CustomSelect,
  CustomToggle,
  CustomTextarea,
  FormSection,
} from '../components';

const ImportForm = () => {
  const [formData, setFormData] = useState({
    remitDate: '',
    owrm: '',
    remitAmount: '',
    fxRate: '',
    currency: 'INR',
    netInr: '',
    countryOfOrigin: '',
    vendor: '',
    particulars: '',
    hsnCode: '',
    unit: '',
    qty: '',
    rate: '',
    amount: '',
    shippingDate: '',
    awbNo: '',
    logisticPartners: '',
    shippingType: 'By Air',
    landingDate: '',
    boe: '',
    customDuty: '',
    deliveredDate: '',
    clearanceStatus: '',
    documentDate: '',
    documentName: '',
  });

  const handleInputChange = (field, value) => {
    setFormData({
      ...formData,
      [field]: value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Import Form Data:', formData);
    alert('Import form submitted! Check console for details.');
  };

  const currencyOptions = [
    { value: 'INR', label: 'Indian Rupee (INR)' },
    { value: 'USD', label: 'US Dollar (USD)' },
    { value: 'EUR', label: 'Euro (EUR)' },
  ];

  const shippingOptions = [
    { value: 'By Air', label: 'By Air' },
    { value: 'By PORT', label: 'By PORT' },
  ];

  const clearanceStatusOptions = [
    { value: 'pending', label: 'Pending' },
    { value: 'cleared', label: 'Cleared' },
    { value: 'under_review', label: 'Under Review' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-[100vw] sm:max-w-[98vw] md:max-w-4xl lg:max-w-5xl xl:max-w-6xl mx-auto">
        <h1 className="font-bold text-gray-800 mb-8" style={{ fontSize: '1.5rem' }}>Import Add</h1>

        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-lg p-8">
          {/* Remittance Information */}
          <FormSection title="Remittance Information">
            <CustomDatePicker
              label="Remit Date"
              value={formData.remitDate}
              onChange={(e) => handleInputChange('remitDate', e.target.value)}
              required
            />
            <CustomInput
              label="OWRM"
              placeholder="Enter OWRM"
              value={formData.owrm}
              onChange={(e) => handleInputChange('owrm', e.target.value)}
            />
            <CustomInput
              label="Remit Amount"
              type="number"
              placeholder="Enter remit amount"
              value={formData.remitAmount}
              onChange={(e) => handleInputChange('remitAmount', e.target.value)}
            />
            <CustomInput
              label="FX Rate"
              type="number"
              placeholder="Enter FX rate"
              value={formData.fxRate}
              onChange={(e) => handleInputChange('fxRate', e.target.value)}
            />
            <CustomSelect
              label="Currency"
              options={currencyOptions}
              value={formData.currency}
              onChange={(e) => handleInputChange('currency', e.target.value)}
            />
            <CustomInput
              label="Net INR"
              type="number"
              placeholder="Enter net INR"
              value={formData.netInr}
              onChange={(e) => handleInputChange('netInr', e.target.value)}
            />
            <CustomInput
              label="Country of Origin"
              placeholder="Enter country"
              value={formData.countryOfOrigin}
              onChange={(e) => handleInputChange('countryOfOrigin', e.target.value)}
            />
            <CustomInput
              label="Vendor"
              placeholder="Enter vendor name"
              value={formData.vendor}
              onChange={(e) => handleInputChange('vendor', e.target.value)}
            />
          </FormSection>

          {/* Imported Items */}
          <FormSection title="Imported Item(s)">
            <CustomInput
              label="Particulars"
              placeholder="Enter particulars"
              value={formData.particulars}
              onChange={(e) => handleInputChange('particulars', e.target.value)}
            />
            <CustomInput
              label="HSN Code"
              placeholder="Enter HSN code"
              value={formData.hsnCode}
              onChange={(e) => handleInputChange('hsnCode', e.target.value)}
            />
            <CustomInput
              label="Unit"
              placeholder="Enter unit"
              value={formData.unit}
              onChange={(e) => handleInputChange('unit', e.target.value)}
            />
            <CustomInput
              label="QTY"
              type="number"
              placeholder="Enter quantity"
              value={formData.qty}
              onChange={(e) => handleInputChange('qty', e.target.value)}
            />
            <CustomInput
              label="Rate"
              type="number"
              placeholder="Enter rate"
              value={formData.rate}
              onChange={(e) => handleInputChange('rate', e.target.value)}
            />
            <CustomInput
              label="Amount"
              type="number"
              placeholder="Enter amount"
              value={formData.amount}
              onChange={(e) => handleInputChange('amount', e.target.value)}
            />
          </FormSection>

          {/* Shipping Details */}
          <FormSection title="Shipping Details">
            <CustomDatePicker
              label="Shipping Date"
              value={formData.shippingDate}
              onChange={(e) => handleInputChange('shippingDate', e.target.value)}
            />
            <CustomInput
              label="AWB No"
              placeholder="Enter air waybill number"
              value={formData.awbNo}
              onChange={(e) => handleInputChange('awbNo', e.target.value)}
            />
            <CustomInput
              label="Logistic Partners"
              placeholder="Enter logistic partner"
              value={formData.logisticPartners}
              onChange={(e) => handleInputChange('logisticPartners', e.target.value)}
            />
            <div className="md:col-span-2 lg:col-span-3">
              <CustomToggle
                label="Shipping Type"
                options={shippingOptions}
                value={formData.shippingType}
                onChange={(value) => handleInputChange('shippingType', value)}
              />
            </div>
          </FormSection>

          {/* Custom Clearance */}
          <FormSection title="Custom Clearance">
            <CustomDatePicker
              label="Landing Date"
              value={formData.landingDate}
              onChange={(e) => handleInputChange('landingDate', e.target.value)}
            />
            <CustomInput
              label="Bill Of Entry (BOE)"
              placeholder="Enter BOE number"
              value={formData.boe}
              onChange={(e) => handleInputChange('boe', e.target.value)}
            />
            <CustomInput
              label="Custom Duty"
              type="number"
              placeholder="Enter custom duty"
              value={formData.customDuty}
              onChange={(e) => handleInputChange('customDuty', e.target.value)}
            />
            <CustomDatePicker
              label="Delivered Date"
              value={formData.deliveredDate}
              onChange={(e) => handleInputChange('deliveredDate', e.target.value)}
            />
            <CustomSelect
              label="Clearance Status"
              options={clearanceStatusOptions}
              value={formData.clearanceStatus}
              onChange={(e) => handleInputChange('clearanceStatus', e.target.value)}
            />
          </FormSection>

          {/* Related Documents */}
          <FormSection title="Related Documents">
            <CustomDatePicker
              label="Document Date"
              value={formData.documentDate}
              onChange={(e) => handleInputChange('documentDate', e.target.value)}
            />
            <CustomSelect
              label="Document Name"
              options={[
                { value: 'invoice', label: 'Invoice' },
                { value: 'packing_list', label: 'Packing List' },
                { value: 'shipping_doc', label: 'Shipping Document' },
              ]}
              value={formData.documentName}
              onChange={(e) => handleInputChange('documentName', e.target.value)}
            />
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

export default ImportForm;
