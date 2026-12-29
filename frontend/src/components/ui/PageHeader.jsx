
import "./PageHeader.css";

const PageHeader = ({
  eyebrow,
  title,
  description,
  breadcrumbs = [],
  actions,
  className = ""
}) => {
  return (
    <header className={`pf-page-header ${className}`}>
      {breadcrumbs.length > 0 && (
        <nav className="pf-page-header__breadcrumbs" aria-label="Breadcrumb">
          {breadcrumbs.map((item, index) => (
            <span key={`${item}-${index}`}>
              {index > 0 && (
                <span className="pf-page-header__separator">/</span>
              )}
              <span
                className={
                  index === breadcrumbs.length - 1
                    ? "pf-page-header__current"
                    : ""
                }
              >
                {item}
              </span>
            </span>
          ))}
        </nav>
      )}

      <div className="pf-page-header__content">
        <div className="pf-page-header__text">
          {eyebrow && (
            <p className="pf-page-header__eyebrow">{eyebrow}</p>
          )}

          <h1 className="pf-page-header__title">{title}</h1>

          {description && (
            <p className="pf-page-header__description">
              {description}
            </p>
          )}
        </div>

        {actions && (
          <div className="pf-page-header__actions">
            {actions}
          </div>
        )}
      </div>
    </header>
  );
};

export default PageHeader;
