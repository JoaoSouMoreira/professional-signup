import { FormData } from '../models/FormData';

const API_BASE_URL = 'http://localhost:8000/api';

export const fetchProfessionals = async (sourceFilter: string) => {
  let url = `${API_BASE_URL}/professionals/`;
  if (sourceFilter) {
  url += `?source=${sourceFilter}`;
  }
  const response = await fetch(url);
  if (!response.ok) throw new Error('Failed to fetch data');
  return response.json();
};

export const submitProfessional = async (formData: FormData) => {
  const response = await fetch(`${API_BASE_URL}/professionals/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(formData),
  });

  if (!response.ok) {
    const errData = await response.json();
    const msg = errData.email ? `Email error: ${errData.email[0]}` : 'Failed to create professional';
    throw new Error(msg);
  }

  return response.json();
}

export const submitBulkProfessionals = async (data: FormData[]) => {
  if (data.length === 0) {
    throw new Error("No valid data found in CSV");
  }

  const response = await fetch(`${API_BASE_URL}/professionals/bulk/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
      throw new Error("Failed to upload data");
  }

  return response.json();

}