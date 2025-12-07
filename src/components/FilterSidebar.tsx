import { FilterGroup, SortOption } from '../types/workflow';

interface FilterSidebarProps {
  selectedGroup: FilterGroup;
  onGroupChange: (group: FilterGroup) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  sortOption: SortOption;
  onSortChange: (sort: SortOption) => void;
  onClearFilters: () => void;
}

/**
 * FilterSidebar Component
 * Provides filtering and search controls for workflows
 */
export default function FilterSidebar({
  selectedGroup,
  onGroupChange,
  searchQuery,
  onSearchChange,
  sortOption,
  onSortChange,
  onClearFilters
}: FilterSidebarProps) {
  const groups: { value: FilterGroup; label: string; icon: string }[] = [
    { value: 'all', label: 'All Workflows', icon: '📦' },
    { value: 'Outlook & Scheduling', label: 'Outlook & Scheduling', icon: '📧' },
    { value: 'Deposition', label: 'Deposition', icon: '📋' },
    { value: 'Client Intake', label: 'Client Intake', icon: '👤' }
  ];

  const sortOptions: { value: SortOption; label: string }[] = [
    { value: 'name', label: 'Name (A-Z)' },
    { value: 'date', label: 'Last Updated' },
    { value: 'group', label: 'Group' }
  ];

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      {/* Search */}
      <div className="mb-6">
        <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-2">
          Search Workflows
        </label>
        <input
          type="text"
          id="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search by name or description..."
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
        />
      </div>

      {/* Filter by Group */}
      <div className="mb-6">
        <h3 className="text-sm font-medium text-gray-700 mb-3">Filter by Group</h3>
        <div className="space-y-2">
          {groups.map((group) => (
            <label
              key={group.value}
              className="flex items-center space-x-3 cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition-colors"
            >
              <input
                type="radio"
                name="group"
                value={group.value}
                checked={selectedGroup === group.value}
                onChange={(e) => onGroupChange(e.target.value as FilterGroup)}
                className="w-4 h-4 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-lg">{group.icon}</span>
              <span className="text-sm text-gray-700">{group.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Sort Options */}
      <div className="mb-6">
        <label htmlFor="sort" className="block text-sm font-medium text-gray-700 mb-2">
          Sort By
        </label>
        <select
          id="sort"
          value={sortOption}
          onChange={(e) => onSortChange(e.target.value as SortOption)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors bg-white"
        >
          {sortOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {/* Clear Filters */}
      <button
        onClick={onClearFilters}
        className="w-full px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
      >
        Clear Filters
      </button>
    </div>
  );
}
