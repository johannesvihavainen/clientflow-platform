'use client';

import { useState, FormEvent, useCallback, useEffect } from 'react';
import type { CreateInquiryData } from '@/lib/types';
import { InquiryStatus } from '@/lib/types';

interface InquiryFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function InquiryFormModal({ isOpen, onClose, onSuccess }: InquiryFormModalProps) {
  const [formData, setFormData] = useState<CreateInquiryData>({
    name: '',
    email: '',
    phone: '',
    vehicleMake: '',
    vehicleModel: '',
    requestedService: '',
    additionalInfo: undefined,
  });

  // Reset form data when modal opens
  const handleModalOpen = useCallback(() => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      vehicleMake: '',
      vehicleModel: '',
      requestedService: '',
      additionalInfo: undefined,
    });
  }, []);

  const handleClose = useCallback(() => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      vehicleMake: '',
      vehicleModel: '',
      requestedService: '',
      additionalInfo: undefined,
    });
  }, []);

  useEffect(() => {
    if (isOpen) {
      handleClose();
    }
  }, [isOpen, handleClose]);

  const saveInquiryToLocalStorage = (inquiry: CreateInquiryData & { id?: string; status?: InquiryStatus }): void => {
    const inquiries = JSON.parse(localStorage.getItem('ClientFlowInquiries') || '[]');
    
    // Generate new ID if not provided
    const newId = inquiry.id || Date.now().toString();
    
    // Create the full inquiry with ID and initial New status
    inquiries.push({ ...inquiry, id: newId, status: 'New' });

    localStorage.setItem('ClientFlowInquiries', JSON.stringify(inquiries));
    console.log('Saved inquiry to localStorage:', { ...inquiry, id: newId, status: 'New' });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    // Save inquiry to localStorage first
    saveInquiryToLocalStorage(formData);
    
    // In production, this would call an API. For now, just close the modal and show success message.
    onSuccess();
  };

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/70 backdrop-blur-sm transition-opacity"
            onClick={onClose}
          />

          {/* Modal Content */}
          <div className="relative bg-zinc-900 border border-zinc-700 rounded-lg max-w-md w-full shadow-2xl z-10">
            {/* Close Button */}
            <button 
              onClick={onClose}
              className="absolute top-3 right-3 text-gray-400 hover:text-white transition-colors"
            >
              ✕
            </button>

            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <h2 className="text-xl font-semibold text-white text-center">Request a Quote</h2>

              {/* Name */}
              <div>
                <label htmlFor="name" className="block text-xs font-medium text-gray-400 uppercase mb-2">
                  Your Name
                </label>
                <input
                  type="text"
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded text-white placeholder-gray-500 focus:outline-none focus:border-[#546778] transition-colors"
                  placeholder="John Doe"
                />
              </div>

              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-xs font-medium text-gray-400 uppercase mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  id="email"
                  value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded text-white placeholder-gray-500 focus:outline-none focus:border-[#546778] transition-colors"
                  placeholder="john.doe@email.com"
                />
              </div>

              {/* Phone */}
              <div>
                <label htmlFor="phone" className="block text-xs font-medium text-gray-400 uppercase mb-2">
                  Phone Number
                </label>
                <input
                  type="tel"
                  id="phone"
                  value={formData.phone}
                              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded text-white placeholder-gray-500 focus:outline-none focus:border-[#546778] transition-colors"
                  placeholder="(555) 123-4567"
                />
              </div>

              {/* Vehicle Make */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="make" className="block text-xs font-medium text-gray-400 uppercase mb-2">
                    Make
                  </label>
                  <select
                    id="make"
                    value={formData.vehicleMake}
                              onChange={(e) => setFormData({ ...formData, vehicleMake: e.target.value })}
                    className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded text-white focus:outline-none focus:border-[#546778] transition-colors"
                  >
                    <option value="">Select make</option>
                    <option value="Toyota">Toyota</option>
                    <option value="Honda">Honda</option>
                    <option value="Ford">Ford</option>
                    <option value="BMW">BMW</option>
                    <option value="Mercedes-Benz">Mercedes-Benz</option>
                    <option value="Audi">Audi</option>
                    <option value="Lexus">Lexus</option>
                  </select>
                </div>

                {/* Vehicle Model */}
                <div>
                  <label htmlFor="model" className="block text-xs font-medium text-gray-400 uppercase mb-2">
                    Model
                  </label>
                  <input
                    type="text"
                                id="model"
                              value={formData.vehicleModel}
                              onChange={(e) => setFormData({ ...formData, vehicleModel: e.target.value })}
                    className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded text-white placeholder-gray-500 focus:outline-none focus:border-[#546778] transition-colors"
                    placeholder="e.g., Camry"
                  />
                </div>
              </div>

              {/* Service Type */}
              <div className="grid grid-cols-3 gap-3">
                {['Exterior', 'Interior', 'Full'].map((type, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setFormData({ 
                      ...formData, 
                      requestedService: formData.requestedService === type ? '' : type 
                    })}
                    className={`px-2 py-2 rounded text-sm font-medium transition-colors ${
                      formData.requestedService === type 
                        ? 'bg-[#546778] text-white' 
                        : 'bg-zinc-800 text-gray-300 hover:bg-zinc-700'
                    }`}
                  >
                    {type}
                  </button>
                ))}
                <div></div>
              </div>

              {/* Additional Info */}
              <div>
                <label htmlFor="additionalInfo" className="block text-xs font-medium text-gray-400 uppercase mb-2">
                  Additional Information (Optional)
                </label>
                <textarea
                  id="additionalInfo"
                  rows={3}
                  value={formData.additionalInfo || ''}
                  onChange={(e) => setFormData({ ...formData, additionalInfo: e.target.value || undefined })}
                  className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded text-white placeholder-gray-500 focus:outline-none focus:border-[#546778] transition-colors"
                  placeholder="Mention any special needs or preferences..."
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full py-3 bg-[#546778] text-white font-medium rounded hover:opacity-90 transition-opacity"
              >
                Request Quote
              </button>
            </form>

            {/* Footer */}
            <p className="px-6 pb-6 text-xs text-gray-500 text-center">
              This is a demo. No actual data will be sent.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
