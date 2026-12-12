import React from 'react';
import { RotateCcw, Search } from 'lucide-react';

export interface SearchFilters {
  name: string;
  venue: string;
  category: string;
  minPrice: string;
  maxPrice: string;
  startDate: string;
  endDate: string;
}

interface Props {
  filters: SearchFilters;
  onChange: (next: SearchFilters) => void;
  onSearch: (overrideFilters?: SearchFilters) => void;
  onReset?: () => void;
}

const inputStyle =
  'px-3 py-2 bg-[#F7F5F0] border border-[#171614]/12 rounded-lg text-sm text-[#171614] placeholder:text-[#847F77] focus:bg-white focus:border-[#171614]/40 focus:outline-none transition-colors';

export function SearchBar({ filters, onChange, onSearch, onReset }: Props) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch();
  };

  const handleCategoryChange = (category: string) => {
    const next = { ...filters, category };
    onChange(next);
    onSearch(next);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white p-4 rounded-xl border border-[#171614]/12 mb-6"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <input
          type="text"
          placeholder="Event name"
          value={filters.name}
          onChange={(e) => onChange({ ...filters, name: e.target.value })}
          className={inputStyle}
        />
        <input
          type="text"
          placeholder="Venue or city"
          value={filters.venue}
          onChange={(e) => onChange({ ...filters, venue: e.target.value })}
          className={inputStyle}
        />
        <select
          aria-label="Category"
          value={filters.category}
          onChange={(e) => handleCategoryChange(e.target.value)}
          className={inputStyle}
        >
          <option value="">All events</option>
          <option value="concert">Concert</option>
          <option value="conference">Conference</option>
          <option value="sports">Sports</option>
          <option value="theatre">Theatre</option>
        </select>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min="0"
            placeholder="Min ₹"
            value={filters.minPrice}
            onChange={(e) => onChange({ ...filters, minPrice: e.target.value })}
            className={`${inputStyle} tabular-nums`}
          />
          <input
            type="number"
            min="0"
            placeholder="Max ₹"
            value={filters.maxPrice}
            onChange={(e) => onChange({ ...filters, maxPrice: e.target.value })}
            className={`${inputStyle} tabular-nums`}
          />
        </div>
        <input
          type="date"
          aria-label="Start Date"
          value={filters.startDate}
          onChange={(e) => onChange({ ...filters, startDate: e.target.value })}
          className={`${inputStyle} tabular-nums`}
        />
        <input
          type="date"
          aria-label="End Date"
          value={filters.endDate}
          onChange={(e) => onChange({ ...filters, endDate: e.target.value })}
          className={`${inputStyle} tabular-nums`}
        />
        <div className="lg:col-span-2 flex gap-2">
          <button
            type="submit"
            className="flex-1 flex items-center justify-center gap-2 bg-[#171614] hover:bg-[#2C2A26] text-[#F7F5F0] px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            <Search className="w-4 h-4" strokeWidth={1.5} />
            Search
          </button>
          {onReset && (
            <button
              type="button"
              onClick={onReset}
              className="flex items-center justify-center gap-1.5 px-3 py-2 border border-[#171614]/15 hover:bg-[#F7F5F0] text-[#5C5852] rounded-lg text-sm font-medium transition-colors"
              title="Clear filters"
            >
              <RotateCcw className="w-4 h-4" strokeWidth={1.5} />
              Clear
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
