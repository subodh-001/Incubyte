import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { authApi } from '../api/endpoints';
import { AuthProvider } from '../context/AuthContext';
import { Profile } from '../pages/Profile';

vi.mock('../api/endpoints', async () => {
  const actual = await vi.importActual<typeof import('../api/endpoints')>('../api/endpoints');
  return {
    ...actual,
    authApi: {
      ...actual.authApi,
      getProfile: vi.fn().mockResolvedValue({
        user: {
          id: 1,
          name: 'Subodh Kumar',
          email: 'subodh@example.com',
          role: 'USER',
          emailVerified: true,
          createdAt: new Date().toISOString(),
        },
        stats: {
          totalBookings: 2,
          activeTickets: 3,
          totalSpent: 2497,
        },
      }),
    },
  };
});

describe('Profile', () => {
  it('renders user profile details and booking stats', async () => {
    localStorage.setItem(
      'user',
      JSON.stringify({ id: 1, name: 'Subodh Kumar', email: 'subodh@example.com', role: 'USER' })
    );

    render(
      <AuthProvider>
        <MemoryRouter>
          <Profile />
        </MemoryRouter>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(authApi.getProfile).toHaveBeenCalled();
      expect(screen.getByText('Subodh Kumar')).toBeInTheDocument();
      expect(screen.getByText('Verified')).toBeInTheDocument();
      expect(screen.getByText('₹2,497')).toBeInTheDocument();
    });
  });
});
