import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BookModal } from '../components/BookModal';
import { EventItem } from '../types';

const sampleEvent: EventItem = {
  id: 1,
  code: 'EVT-101',
  name: 'Tech Summit',
  venue: 'Convention Center',
  category: 'conference',
  dateTime: new Date(Date.now() + 86400000).toISOString(),
  price: 50,
  seatsAvailable: 10,
};

describe('BookModal', () => {
  it('updates total price as ticket count changes and submits selected tickets', async () => {
    const onConfirm = vi.fn().mockResolvedValue(undefined);
    const onClose = vi.fn();
    render(<BookModal event={sampleEvent} onClose={onClose} onConfirm={onConfirm} />);

    const input = screen.getByLabelText(/Number of Tickets/i);
    await userEvent.clear(input);
    await userEvent.type(input, '3');

    expect(screen.getByText('$150.00')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Confirm Booking' }));
    expect(onConfirm).toHaveBeenCalledWith(3);
  });
});

