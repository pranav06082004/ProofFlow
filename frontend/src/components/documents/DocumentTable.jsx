
import { Eye, FileText } from "lucide-react";
import Badge from "../ui/Badge";
import "./DocumentTable.css";

const DocumentTable = ({ documents = [], onView }) => {
  if (documents.length === 0) {
    return (
      <div className="pf-document-empty">
        <FileText size={30} />
        <h3>No documents found</h3>
        <p>Try changing your search or filters.</p>
      </div>
    );
  }

  const reviewVariants = {
    approved: "success",
    pending: "info",
    rejected: "danger"
  };

  const expiryVariants = {
    valid: "success",
    expiringSoon: "warning",
    expired: "danger"
  };

  const expiryLabels = {
    valid: "Valid",
    expiringSoon: "Expiring Soon",
    expired: "Expired"
  };

  return (
    <div className="pf-document-table-wrapper">
      <table className="pf-document-table">
        <thead>
          <tr>
            <th>DOCUMENT</th>
            <th>VENDOR</th>
            <th>UPLOADED</th>
            <th>EXPIRY DATE</th>
            <th>REVIEW</th>
            <th>EXPIRY</th>
            <th>ACTION</th>
          </tr>
        </thead>

        <tbody>
          {documents.map((document) => (
            <tr key={document.id}>
              <td>
                <div className="pf-document-identity">
                  <div className="pf-document-icon">
                    <FileText size={18} />
                  </div>

                  <div>
                    <strong>
                      {document.name || "Untitled document"}
                    </strong>
                    <span>{document.type || "Unknown type"}</span>
                  </div>
                </div>
              </td>

              <td className="pf-document-vendor">
                {document.vendor || "Unassigned"}
              </td>

              <td className="pf-document-date">
                {document.uploaded || "—"}
              </td>

              <td className="pf-document-date">
                {document.expiry || "Not set"}
              </td>

              <td>
                <Badge
                  variant={reviewVariants[document.reviewStatus] || "neutral"}
                  size="small"
                  dot
                >
                  {document.reviewStatus || "Unknown"}
                </Badge>
              </td>

              <td>
                <Badge
                  variant={expiryVariants[document.expiryStatus] || "neutral"}
                  size="small"
                  dot
                >
                  {expiryLabels[document.expiryStatus] || "Unknown"}
                </Badge>
              </td>

              <td>
                <div className="pf-document-actions">
                  <button
                    type="button"
                    aria-label={`View ${document.name || "document"}`}
                    title="View document"
                    onClick={() => onView?.(document)}
                  >
                    <Eye size={16} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default DocumentTable;
