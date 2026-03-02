import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import ProfessionalsPage from './ProfessionalsPage';
import * as api from '../api/client';

vi.mock('../api/client', () => ({
  fetchProfessionals: vi.fn(),
}));

describe('ProfessionalsPage', () => {
  const mockProfessionals = [
    { id: 1, full_name: 'Alice', email: 'alice@test.com', job_title: 'Engineer', company_name: 'Tech', source: 'direct' },
    { id: 2, full_name: 'Bob', email: 'bob@test.com', job_title: 'Manager', company_name: 'Biz', source: 'partner' },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('fetches and displays professionals on mount', async () => {
    vi.mocked(api.fetchProfessionals).mockResolvedValueOnce(mockProfessionals);

    render(<ProfessionalsPage />);

    expect(screen.getByText('Loading professionals...')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('Alice')).toBeInTheDocument();
      expect(screen.getByText('Bob')).toBeInTheDocument();
    });

    expect(api.fetchProfessionals).toHaveBeenCalledWith('');
  });

  it('filters professionals by source', async () => {
    const user = userEvent.setup();
    vi.mocked(api.fetchProfessionals).mockResolvedValue(mockProfessionals);

    render(<ProfessionalsPage />);

    await waitFor(() => screen.getByText('Alice'));

    const filterSelect = screen.getByLabelText(/Filter by Source/i);
    await user.selectOptions(filterSelect, 'partner');

    expect(api.fetchProfessionals).toHaveBeenCalledWith('partner');
  });

  it('opens Add Professional modal when button is clicked', async () => {
    const user = userEvent.setup();
    vi.mocked(api.fetchProfessionals).mockResolvedValue([]);

    render(<ProfessionalsPage />);
    await waitFor(() => screen.getByText('No professionals found.'));

    const addButton = screen.getByRole('button', { name: 'Add Professional' });
    await user.click(addButton);

    expect(screen.getByText('Add New Professional')).toBeInTheDocument();
  });

  it('opens Bulk Upload modal when button is clicked', async () => {
    const user = userEvent.setup();
    vi.mocked(api.fetchProfessionals).mockResolvedValue([]);

    render(<ProfessionalsPage />);
    await waitFor(() => screen.getByText('No professionals found.'));

    const bulkButton = screen.getByRole('button', { name: /Bulk Upload/i });
    await user.click(bulkButton);

    expect(screen.getByText('Bulk Upload Professionals')).toBeInTheDocument();
  });
});