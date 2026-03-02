import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, it, expect } from 'vitest';
import BulkUploadModal from './BulkUploadModal';
import * as api from '../api/client';

vi.mock('../api/client', () => ({
  submitBulkProfessionals: vi.fn(),
}));

describe('BulkUploadModal', () => {
  const mockOnClose = vi.fn();
  const mockOnSuccess = vi.fn();

  it('renders correctly', () => {
    render(<BulkUploadModal onClose={mockOnClose} onSuccess={mockOnSuccess} />);
    expect(screen.getByText('Bulk Upload Professionals')).toBeInTheDocument();
    expect(screen.getByLabelText(/Select CSV File/i)).toBeInTheDocument();
  });

  it('handles file upload and submission successfully', async () => {
    const user = userEvent.setup();
    const csvContent = 'full_name,email,source\nJohn Doe,john@test.com,direct';
    const file = new File([csvContent], 'test.csv', { type: 'text/csv' });
    Object.defineProperty(file, 'text', {
      value: async () => csvContent,
    });
    
    // Mock successful API response
    const mockResults = [{ id: 1, email: 'john@test.com' }];
    vi.mocked(api.submitBulkProfessionals).mockResolvedValueOnce(mockResults);

    render(<BulkUploadModal onClose={mockOnClose} onSuccess={mockOnSuccess} />);

    const input = screen.getByLabelText(/Select CSV File/i);
    await user.upload(input, file);

    const uploadButton = screen.getByRole('button', { name: /Upload/i });
    expect(uploadButton).toBeEnabled();
    
    await user.click(uploadButton);

    await waitFor(() => {
      expect(api.submitBulkProfessionals).toHaveBeenCalled();
    });

    expect(screen.getByText(/Processed 1 records: 1 successful, 0 failed/i)).toBeInTheDocument();
    
    // Wait for the timeout in the component
    await waitFor(() => {
      expect(mockOnSuccess).toHaveBeenCalled();
    }, { timeout: 2000 });
  });

  it('handles API errors', async () => {
    const user = userEvent.setup();
    const csvContent = 'header\ndata';
    const file = new File([csvContent], 'test.csv', { type: 'text/csv' });
    Object.defineProperty(file, 'text', {
      value: async () => csvContent,
    });
    vi.mocked(api.submitBulkProfessionals).mockRejectedValueOnce(new Error('Upload failed'));

    render(<BulkUploadModal onClose={mockOnClose} onSuccess={mockOnSuccess} />);

    const input = screen.getByLabelText(/Select CSV File/i);
    await user.upload(input, file);
    
    const uploadButton = screen.getByRole('button', { name: /Upload/i });
    await user.click(uploadButton);

    await waitFor(() => {
      expect(screen.getByText('Upload failed')).toBeInTheDocument();
    });
  });

  it('calls onClose when Cancel is clicked', async () => {
    const user = userEvent.setup();
    render(<BulkUploadModal onClose={mockOnClose} onSuccess={mockOnSuccess} />);

    const cancelButton = screen.getByRole('button', { name: /Cancel/i });
    await user.click(cancelButton);

    expect(mockOnClose).toHaveBeenCalled();
  });
});