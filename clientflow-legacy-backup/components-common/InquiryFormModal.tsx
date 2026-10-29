'use client';

import React, { useState, ForwardedRef, RefObject } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import InquiryTable from './InquiryTable';

function getStatusColor(status) {
  switch (status?.toLowerCase()) {
    case 'new':
      return '#10B981'; // green-500
    case 'in_progress':
    case 'under_review':
      return '#3B82F6'; // blue-500
    case 'completed':
      return '#10B981'; // green-500
    case 'cancelled':
      return '#EF4444'; // red-500
    default:
      return '#6B7280'; // gray-600
  }
}

export default function InquiryFormModal({ isOpen, onClose }) {
  const [formData, setFormData] = useState({
    inquiryType: 'customer',
    customerName: '',
    contactNumber: '',
    serviceArea: '',
    message: '',
  });
  const [status, setStatus] = useState('New');

  const selectedArea = formData.serviceArea?.toUpperCase();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      // Save customer inquiry to localStorage using the useStorage hook
      await new Promise((resolve, reject) => {
        localStorage.setItem('customer_inquiries', JSON.stringify(formData).slice(1));
        resolve(true);
      }).catch(reject);

      // Show success message after delay
      setTimeout(() => {
        onClose();
      }, 2000);
    } catch (error) {
      console.error('Error saving inquiry:', error);
    }
  };

  return (
    <motion.div
      className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="bg-white rounded-lg shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 20 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-2xl font-bold text-gray-800">
            Submit Inquiry
          </h2>
          {isOpen && (
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <svg
                className="w-6 h-6 text-gray-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit}>
          <div className="p-6 space-y-4">
            {/* Inquiry Type */}
            <select
              name="inquiryType"
              value={formData.inquiryType}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
            >
              <option value="customer">Customer Inquiry</option>
              <option value="employee">Employee Inquiry</option>
            </select>

            {/* Customer Information */}
            {formData.inquiryType === 'customer' && (
              <>
                <input
                  type="text"
                  name="customerName"
                  placeholder="Full Name"
                  value={formData.customerName}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  required
                />

                <input
                  type="tel"
                  name="contactNumber"
                  placeholder="Phone Number"
                  value={formData.contactNumber}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  required
                />

                <input
                  type="text"
                  name="serviceArea"
                  placeholder="Service Area (e.g., CITY CENTER)"
                  value={formData.serviceArea}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                />

                <button
                  type="submit"
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors"
                >
                  Submit Inquiry
                </button>
              </>
            )}

            {/* Employee Information */}
            {formData.inquiryType === 'employee' && (
              <p className="text-gray-600 text-sm">
                For employee inquiries, please contact your manager or HR department.
              </p>
            )}

            {/* Display Inquiry History for Customer Type */}
            {formData.inquiryType === 'customer' && formData.customerName && (
              <div className="border-t pt-4 mt-6">
                <h3 className="text-lg font-semibold mb-4 text-gray-800">
                  Your Recent Inquiries
                </h3>
                <InquiryTable
                  inquiries={JSON.parse(localStorage.getItem('customer_inquiries') || '[]')}
                  serviceArea={selectedArea}
                />
              </div>
            )}
          </div>
        </form>

        {isOpen && (
          <button
            onClick={onClose}
            className="mx-6 mt-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Close
          </button>
        )}
      </motion.div>
    </motion.div>
  );
}
