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

    expect(
      screen.getByText(/Reserve seats for concerts, tech summits, sports, and theatre across India/i)
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Get started/i })).toHaveAttribute('href', '/register');
    expect(screen.getAllByRole('link', { name: /Sign in/i })[0]).toHaveAttribute(
      'href',
      '/login'
    );
  });
});
