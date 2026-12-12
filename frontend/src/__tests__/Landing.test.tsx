import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { Landing } from '../pages/Landing';

describe('Landing', () => {
  it('renders hero headline and guest CTAs when signed out', () => {
    localStorage.clear();
    render(
      <AuthProvider>
        <MemoryRouter>
          <Landing />
        </MemoryRouter>
      </AuthProvider>
    );

    expect(screen.getByText(/Book live events with/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Get Started Free/i })).toHaveAttribute(
      'href',
      '/register'
    );
    expect(screen.getAllByRole('link', { name: /Sign In/i })[0]).toHaveAttribute(
      'href',
      '/login'
    );
  });
});
