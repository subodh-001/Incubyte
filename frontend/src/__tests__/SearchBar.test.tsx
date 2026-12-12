import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SearchBar, SearchFilters } from '../components/SearchBar';

const empty: SearchFilters = {
  name: '',
  venue: '',
  category: '',
  minPrice: '',
  maxPrice: '',
  startDate: '',
  endDate: '',
};

describe('SearchBar', () => {
  it('triggers immediate search when category dropdown changes', async () => {
    const onChange = vi.fn();
    const onSearch = vi.fn();

    render(<SearchBar filters={empty} onChange={onChange} onSearch={onSearch} />);

    const select = screen.getByLabelText('Category');
    await userEvent.selectOptions(select, 'concert');

    expect(onChange).toHaveBeenCalledWith({ ...empty, category: 'concert' });
    expect(onSearch).toHaveBeenCalledWith({ ...empty, category: 'concert' });
  });
});
