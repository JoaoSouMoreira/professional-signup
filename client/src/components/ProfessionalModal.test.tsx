import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, it, expect, afterEach } from 'vitest';
import ProfessionalModal from './ProfessionalModal';
import * as api from '../api/client';

// Mock the API client
vi.mock('../api/client', () => ({
  submitProfessional: vi.fn(),
}));

describe('ProfessionalModal', () => {
  const mockOnClose = vi.fn();
  const mockOnSuccess = vi.fn();

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('renders correctly', () => {
    render(<ProfessionalModal onClose={mockOnClose} onSuccess={mockOnSuccess} />);
    expect(screen.getByText('Add New Professional')).toBeInTheDocument();
    expect(screen.getByLabelText(/Full Name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Email/i)).toBeInTheDocument();
  });

  it('submits the form with valid data', async () => {
    const user = userEvent.setup();
    const mockResponse = { id: 1, full_name: 'John Doe', email: 'john@example.com' };
    vi.mocked(api.submitProfessional).mockResolvedValueOnce(mockResponse);

    render(<ProfessionalModal onClose={mockOnClose} onSuccess={mockOnSuccess} />);

    await user.type(screen.getByLabelText(/Full Name/i), 'John Doe');
    await user.type(screen.getByLabelText(/Email/i), 'john@example.com');
    await user.type(screen.getByLabelText(/Job Title/i), 'Developer');
    await user.type(screen.getByLabelText(/Company Name/i), 'Acme Inc');
    
    const submitButton = screen.getByRole('button', { name: /Submit/i });
    await user.click(submitButton);

    expect(api.submitProfessional).toHaveBeenCalledWith({
      full_name: 'John Doe',
      email: 'john@example.com',
      job_title: 'Developer',
      company_name: 'Acme Inc',
      source: 'direct'
    });

    await waitFor(() => {
      expect(mockOnSuccess).toHaveBeenCalledWith(mockResponse);
    });
  });

  it('displays error message when submission fails', async () => {
    const user = userEvent.setup();
    vi.mocked(api.submitProfessional).mockRejectedValueOnce(new Error('Email already exists'));

    render(<ProfessionalModal onClose={mockOnClose} onSuccess={mockOnSuccess} />);

    await user.type(screen.getByLabelText(/Full Name/i), 'Jane Doe');
    await user.type(screen.getByLabelText(/Email/i), 'jane@example.com');
    
    const submitButton = screen.getByRole('button', { name: /Submit/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('Email already exists')).toBeInTheDocument();
    });
    expect(mockOnSuccess).not.toHaveBeenCalled();
  });

  it('calls onClose when Cancel is clicked', async () => {
    const user = userEvent.setup();
    render(<ProfessionalModal onClose={mockOnClose} onSuccess={mockOnSuccess} />);

    const cancelButton = screen.getByRole('button', { name: /Cancel/i });
    await user.click(cancelButton);

    expect(mockOnClose).toHaveBeenCalled();
  });
});