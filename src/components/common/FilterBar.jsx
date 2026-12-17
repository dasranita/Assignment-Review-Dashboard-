import { SearchIcon } from './Icons';

const selectCls =
  'rounded-lg border border-slate-300 bg-white py-2 pl-3 pr-8 text-sm text-slate-700 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200';

/** Search + status filter + sort controls shared by both dashboards. */
export default function FilterBar({ query, onQuery, status, onStatus, statusOptions, sortBy, onSort, sortOptions }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <label htmlFor="search" className="sr-only">
          Search assignments
        </label>
        <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          id="search"
          type="search"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder="Search by title or description…"
          className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
        />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:flex">
        <div>
          <label htmlFor="status-filter" className="sr-only">
            Filter by status
          </label>
          <select id="status-filter" value={status} onChange={(e) => onStatus(e.target.value)} className={`w-full ${selectCls}`}>
            {statusOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="sort-by" className="sr-only">
            Sort assignments
          </label>
          <select id="sort-by" value={sortBy} onChange={(e) => onSort(e.target.value)} className={`w-full ${selectCls}`}>
            {sortOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
