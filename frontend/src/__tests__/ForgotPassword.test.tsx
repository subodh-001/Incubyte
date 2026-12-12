import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ForgotPassword } from '../pages/ForgotPassword';

describe('ForgotPassword', () => {
  it('renders email reset request form', () => {
    render(
      <MemoryRouter>
        <ForgotPassword />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: /Reset your password/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Send reset code/i })).toBeInTheDocument();
  });
});

