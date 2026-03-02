import React, { useState, ChangeEvent, SubmitEvent } from 'react';
import { submitProfessional } from '../api/client';
import { FormData } from '../models/FormData';

interface ProfessionalModalProps {
  onClose: () => void;
  onSuccess: (professional: any) => void;
}

export default function ProfessionalModal({ onClose, onSuccess }: ProfessionalModalProps) {
  const [formData, setFormData] = useState<FormData>({
    full_name: '',
    email: '',
    job_title: '',
    company_name: '',
    source: 'direct'
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: SubmitEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const newProfessional = await submitProfessional(formData);
      onSuccess(newProfessional);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white p-8 rounded-lg w-full max-w-lg shadow-lg">
        <h2 className="text-2xl font-bold mb-4">Add New Professional</h2>
        {error && <div className="bg-red-100 text-red-800 p-3 rounded mb-4">{error}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label htmlFor="full_name" className="block mb-2 font-medium">Full Name</label>
            <input 
              name="full_name" 
              id="full_name"
              value={formData.full_name} 
              onChange={handleChange} 
              required 
              className="w-full p-2 border border-gray-300 rounded box-border"
            />
          </div>
          
          <div className="mb-4">
            <label htmlFor="email" className="block mb-2 font-medium">Email</label>
            <input 
              name="email"  
              id="email"
              type="email" 
              value={formData.email} 
              onChange={handleChange} 
              required 
              className="w-full p-2 border border-gray-300 rounded box-border"
            />
          </div>
          
          <div className="mb-4">
            <label htmlFor="job_title" className="block mb-2 font-medium">Job Title</label>
            <input 
              name="job_title" 
              id="job_title"
              value={formData.job_title} 
              onChange={handleChange} 
              className="w-full p-2 border border-gray-300 rounded box-border"
            />
          </div>
          
          <div className="mb-4">
            <label htmlFor="company_name" className="block mb-2 font-medium">Company Name</label>
            <input 
              name="company_name"
              id="company_name"
              value={formData.company_name} 
              onChange={handleChange} 
              className="w-full p-2 border border-gray-300 rounded box-border"
            />
          </div>
          
          <div className="mb-4">
            <label htmlFor="source" className="block mb-2 font-medium">Source</label>
            <select 
              name="source" 
              id="source"
              value={formData.source} 
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded box-border"
            >
              <option value="direct">Direct</option>
              <option value="partner">Partner</option>
              <option value="internal">Internal</option>
            </select>
          </div>
          
          <div className="flex justify-end gap-4 mt-6">
            <button 
              type="button" 
              onClick={onClose} 
              disabled={submitting}
              className="bg-gray-500 text-white border-none px-4 py-2 rounded cursor-pointer hover:bg-gray-600 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={submitting}
              className="bg-blue-600 text-white border-none px-4 py-2 rounded cursor-pointer hover:bg-blue-700 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {submitting ? 'Saving...' : 'Submit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}