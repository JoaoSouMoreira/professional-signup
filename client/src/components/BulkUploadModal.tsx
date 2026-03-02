import React, { useState, ChangeEvent, SubmitEvent } from 'react';
import { FormData } from '../models/FormData';
import { submitBulkProfessionals } from '../api/client';

interface BulkUploadModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

export default function BulkUploadModal({ onClose, onSuccess }: BulkUploadModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultSummary, setResultSummary] = useState<string | null>(null);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
      setError(null);
      setResultSummary(null);
    }
  };

  const parseCSV = (text: string): FormData[] => {
    const lines = text.split(/\r?\n/);
    if (lines.length < 2) return [];
    
    // Normalize headers: remove quotes, trim, lowercase
    const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, '').toLowerCase());
    
    const data = [];
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      
      // Simple split by comma
      const values = line.split(',');
      
      const obj: any = {};
      headers.forEach((header, index) => {
        let value = values[index] ? values[index].trim() : '';
        // Remove quotes if present
        value = value.replace(/^"|"$/g, '');
        
        // Map to API fields
        if (header === 'full name' || header === 'fullname') obj.full_name = value;
        else if (header === 'email') obj.email = value;
        else if (header === 'phone') obj.phone = value;
        else if (header === 'company' || header === 'company name') obj.company_name = value;
        else if (header === 'title' || header === 'job title') obj.job_title = value;
        else if (header === 'source') obj.source = value;
        else obj[header] = value;
      });
      
      if (!obj.source) obj.source = 'direct';
      data.push(obj);
    }
    return data;
  };

  const handleSubmit = async (e: SubmitEvent) => {
    e.preventDefault();
    if (!file) return;

    setUploading(true);
    setError(null);

    try {
      const text = await file.text();
      const data = parseCSV(text);

      const results = await submitBulkProfessionals(data);
      const successes = results.filter((r: any) => !r.error).length;
      const failures = results.length - successes;
      
      setResultSummary(`Processed ${results.length} records: ${successes} successful, ${failures} failed.`);
      
      if (failures === 0) {
         setTimeout(() => {
             onSuccess();
         }, 1500);
      }
      
    } catch (err: any) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white p-8 rounded-lg w-full max-w-lg shadow-lg">
        <h2 className="text-2xl font-bold mb-4">Bulk Upload Professionals</h2>
        
        {error && <div className="bg-red-100 text-red-800 p-3 rounded mb-4">{error}</div>}
        {resultSummary && <div className="bg-green-100 text-green-800 p-3 rounded mb-4">{resultSummary}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label htmlFor="file" className="block mb-2 font-medium">Select CSV File</label>
            <input 
              id="file"
              type="file" 
              accept=".csv"
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded box-border"
            />
            <p className="text-sm text-gray-500 mt-1">
              Headers: full_name, email, phone, company_name, job_title, source
            </p>
          </div>

          <div className="flex justify-end gap-4 mt-6">
            <button 
              type="button" 
              onClick={onClose} 
              disabled={uploading}
              className="bg-gray-500 text-white border-none px-4 py-2 rounded cursor-pointer hover:bg-gray-600 disabled:opacity-70"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={uploading || !file}
              className="bg-blue-600 text-white border-none px-4 py-2 rounded cursor-pointer hover:bg-blue-700 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {uploading ? 'Uploading...' : 'Upload'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}