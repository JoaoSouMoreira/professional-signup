import React, { useState, useEffect } from 'react';
import ProfessionalModal from './ProfessionalModal';
import BulkUploadModal from './BulkUploadModal';

import { fetchProfessionals } from '../api/client';

interface Professional {
  id: number;
  full_name: string;
  email: string;
  job_title: string;
  company_name: string;
  source: string;
  created_at?: string;
  updated_at?: string;
}

export default function ProfessionalsPage() {
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [loading, setLoading] = useState(false);
  const [sourceFilter, setSourceFilter] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);

  const getProfessionals = async () => {
    setLoading(true);
    try {
      const data = await fetchProfessionals(sourceFilter);
      setProfessionals(data);
    } catch (err) {
      console.error("Error fetching professionals:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getProfessionals();
  }, [sourceFilter]);

  const handleProfessionalAdded = (newProfessional: Professional) => {
    setProfessionals((prev) => [newProfessional, ...prev]);
    setIsModalOpen(false);
  };

  const getBadgeColor = (source: string) => {
    switch(source) {
      case 'direct': return 'bg-blue-100 text-blue-800';
      case 'partner': return 'bg-green-100 text-green-800';
      case 'internal': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto font-sans">
      <h1 className="text-4xl font-bold mb-6">Professionals Directory</h1>
      
      <div className="flex justify-between items-center mb-6 p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center gap-2">
          <label htmlFor="source-filter" className="font-medium">Filter by Source: </label>
          <select 
            id="source-filter"
            value={sourceFilter} 
            onChange={(e) => setSourceFilter(e.target.value)}
            className="p-2 border border-gray-300 rounded"
          >
            <option value="">All Sources</option>
            <option value="direct">Direct</option>
            <option value="partner">Partner</option>
            <option value="internal">Internal</option>
          </select>
        </div>
        
        <div className="flex gap-2">
          <button 
            className="bg-green-600 text-white border-none px-4 py-2 rounded cursor-pointer hover:bg-green-700" 
            onClick={() => setIsBulkModalOpen(true)}
          >
            Bulk Upload
          </button>
          <button 
            className="bg-blue-600 text-white border-none px-4 py-2 rounded cursor-pointer hover:bg-blue-700" 
            onClick={() => setIsModalOpen(true)}
          >
            Add Professional
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center p-8 text-gray-500">Loading professionals...</div>
      ) : (
        <div className="overflow-x-auto shadow-sm rounded-lg">
          <table className="w-full border-collapse bg-white">
            <thead>
              <tr className="bg-gray-100 border-b border-gray-200">
                <th className="p-3 text-left font-semibold">Full Name</th>
                <th className="p-3 text-left font-semibold">Email</th>
                <th className="p-3 text-left font-semibold">Job Title</th>
                <th className="p-3 text-left font-semibold">Company</th>
                <th className="p-3 text-left font-semibold">Source</th>
              </tr>
            </thead>
            <tbody>
              {professionals.length > 0 ? (
                professionals.map((p) => (
                  <tr key={p.id} className="border-b border-gray-200 hover:bg-gray-50">
                    <td className="p-3">{p.full_name}</td>
                    <td className="p-3">{p.email}</td>
                    <td className="p-3">{p.job_title}</td>
                    <td className="p-3">{p.company_name}</td>
                    <td className="p-3">
                      <span className={`px-2 py-1 rounded-full text-xs capitalize ${getBadgeColor(p.source)}`}>
                        {p.source}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="p-3 text-center text-gray-500">No professionals found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {isModalOpen && (
        <ProfessionalModal 
          onClose={() => setIsModalOpen(false)} 
          onSuccess={handleProfessionalAdded}
        />
      )}
      {isBulkModalOpen && (
        <BulkUploadModal 
          onClose={() => setIsBulkModalOpen(false)}
          onSuccess={() => {
            setIsBulkModalOpen(false);
            getProfessionals();
          }}
        />
      )}
    </div>
  );
}