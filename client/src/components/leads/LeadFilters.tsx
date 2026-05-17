import { Search } from 'lucide-react';
import type { LeadFilters as Filters, LeadSource, LeadStatus, SortOrder } from '../../types';
import { LEAD_SOURCES, LEAD_STATUSES } from '../../utils/constants';
import { cn } from '../../utils/cn';
import { Select } from '../ui/Select';

interface LeadFiltersProps {
  filters: Filters;
  onChange: (filters: Filters) => void;
  searchValue: string;
  onSearchChange: (value: string) => void;
}

const fieldClass =
  'h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 shadow-sm transition placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500';

const labelClass = 'block text-sm font-medium leading-5 text-slate-700 dark:text-slate-300';

export function LeadFiltersBar({
  filters,
  onChange,
  searchValue,
  onSearchChange,
}: LeadFiltersProps) {
  const statusOptions = LEAD_STATUSES.map((s) => ({ value: s, label: s }));
  const sourceOptions = LEAD_SOURCES.map((s) => ({ value: s, label: s }));
  const sortOptions = [
    { value: 'latest', label: 'Latest first' },
    { value: 'oldest', label: 'Oldest first' },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="lead-search" className={labelClass}>
          Search
        </label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden
          />
          <input
            id="lead-search"
            type="search"
            placeholder="Name or email..."
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            className={cn(fieldClass, 'pl-9')}
          />
        </div>
      </div>

      <Select
        label="Status"
        placeholder="All statuses"
        value={filters.status || ''}
        onChange={(e) =>
          onChange({ ...filters, status: e.target.value as LeadStatus | '', page: 1 })
        }
        options={statusOptions}
      />

      <Select
        label="Source"
        placeholder="All sources"
        value={filters.source || ''}
        onChange={(e) =>
          onChange({ ...filters, source: e.target.value as LeadSource | '', page: 1 })
        }
        options={sourceOptions}
      />

      <Select
        label="Sort by"
        value={filters.sort || 'latest'}
        onChange={(e) =>
          onChange({ ...filters, sort: e.target.value as SortOrder, page: 1 })
        }
        options={sortOptions}
      />
    </div>
  );
}
