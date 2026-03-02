import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import App from './App';

// Mock the ProfessionalsPage since we only want to test routing/rendering of App
vi.mock('./ProfessionalsPage', () => ({
  default: () => <div data-testid="professionals-page">Professionals Page Content</div>
}));

describe('App', () => {
  it('renders the ProfessionalsPage at the root route', () => {
    // Since App contains the Router, we can render it directly
    render(<App />);
    
    expect(screen.getByTestId('professionals-page')).toBeInTheDocument();
  });
});