import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { eventsApi } from '../api/endpoints';
import { AuthProvider } from '../context/AuthContext';
import { Landing } from '../pages/Landing';

vi.mock('../api/endpoints', async () => {
  const actual = await vi.importActual<typeof import('../api/endpoints')>('../api/endpoints');
  return {
    ...actual,
    eventsApi: {
      ...actual.eventsApi,
      getPublicUpcoming: vi.fn().mockResolvedValue([
        {
          id: 1,
          code: 'EVT-REAL-1',
          name: 'Real DB Concert',
          venue: 'Mumbai Arena',
          category: 'concert',
          dateTime: new Date(Date.now() + 86400_000).toISOString(),
          price: 999,
          seatsAvailable: 50,
          bookedSeats: 0,
        },
      ]),
    },
  };
});

describe('Landing', () => {
  it('renders hero headline, guest CTAs, and live events from API', async () => {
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

    await waitFor(() => {
      expect(eventsApi.getPublicUpcoming).toHaveBeenCalled();
      expect(screen.getAllByText('Real DB Concert').length).toBeGreaterThan(0);
    });
  });
});
