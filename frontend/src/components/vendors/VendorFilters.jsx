
import { Search, SlidersHorizontal, X } from "lucide-react";
import "./VendorFilters.css";

const VendorFilters = ({
  search,
  onSearchChange,
  status,
  onStatusChange
}) => {
  const filters = ["All", "Active", "Pending", "Inactive"];

  return (
    <div className="pf-vendor-filters">
      <div className="pf-vendor-search">
        <Search size={17} />
        <input
          type="search"
          placeholder="Search vendors by name or email..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label="Search vendors"
        />
        {search && (
          <button
            type="button"
            onClick={() => onSearchChange("")}
            aria-label="Clear search"
          >
            <X size={15} />
          </button>
        )}
      </div>

      <div className="pf-vendor-filter-options">
        <span className="pf-vendor-filter-label">
          <SlidersHorizontal size={14} />
          STATUS
        </span>

        <div className="pf-vendor-filter-tabs">
          {filters.map((filter) => (
            <button
              type="button"
              key={filter}
              className={status === filter ? "is-active" : ""}
              onClick={() => onStatusChange(filter)}
              aria-pressed={status === filter}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default VendorFilters;
