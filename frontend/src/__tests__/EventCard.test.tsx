import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { EventCard } from '../components/EventCard';
import { EventItem } from '../types';

const baseEvent: EventItem = {
  id: 1,
  code: 'EVT-101',
  name: 'Rock Concert',
  venue: 'Mumbai Stadium',
  category: 'concert',
  dateTime: new Date(Date.now() + 86400000).toISOString(),
  price: 99,
  seatsAvailable: 25,
};

describe('EventCard', () => {
  it('renders event details and enables Book button for upcoming available event', async () => {
    const onBook = vi.fn();
    render(<EventCard event={baseEvent} onBookClick={onBook} />);

    expect(screen.getByText('Rock Concert')).toBeInTheDocument();
    expect(screen.getByText('25 seats left')).toBeInTheDocument();

    const btn = screen.getByRole('button', { name: 'Book' });
    expect(btn).toBeEnabled();
    await userEvent.click(btn);
    expect(onBook).toHaveBeenCalledWith(baseEvent);
  });

  it('disables Book button when event is sold out', () => {
    render(<EventCard event={{ ...baseEvent, seatsAvailable: 0 }} onBookClick={vi.fn()} />);
    const btn = screen.getByRole('button', { name: 'Sold Out' });
    expect(btn).toBeDisabled();
  });

  it('disables Book button when event has already started', () => {
    const pastTime = new Date(Date.now() - 86400000).toISOString();
    render(<EventCard event={{ ...baseEvent, dateTime: pastTime }} onBookClick={vi.fn()} />);
    const btn = screen.getByRole('button', { name: 'Started' });
    expect(btn).toBeDisabled();
  });
});

