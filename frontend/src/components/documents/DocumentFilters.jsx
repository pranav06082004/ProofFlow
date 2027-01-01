
import { Search, SlidersHorizontal, X } from "lucide-react";
import "./DocumentFilters.css";

const DocumentFilters = ({
  search,
  onSearchChange,
  status,
  onStatusChange
}) => {
  const filters = [
    "All",
    "Verified",
    "Pending",
    "Rejected",
    "Expiring Soon",
    "Expired"
  ];

  return (
    <div className="pf-document-filters">
      <div className="pf-document-search">
        <Search size={17} />

        <input
          type="search"
          placeholder="Search documents or filenames..."
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          aria-label="Search documents"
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

      <div className="pf-document-filter-options">
        <span className="pf-document-filter-label">
          <SlidersHorizontal size={14} />
          STATUS
        </span>

        <div className="pf-document-filter-tabs">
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

export default DocumentFilters;
