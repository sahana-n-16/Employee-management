
function WorkfolioLogo({ showName = true, className = "" }) {
  return (
    <div className={`brand ${className}`.trim()}>
      <div className="brand-logo">
        <svg
          viewBox="0 0 48 48"
          xmlns="http://www.w3.org/2000/svg"
          aria-label="Workfolio logo"
          role="img"
        >
          <path
            d="M24 13V21M12 33V27H36V33M12 27L24 21L36 27"
            stroke="white"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />

          <circle cx="24" cy="10" r="5" fill="white" />
          <circle cx="12" cy="36" r="5" fill="white" />
          <circle cx="36" cy="36" r="5" fill="white" />
        </svg>
      </div>

      {showName && <h1>Workfolio</h1>}
    </div>
  );
}

export default WorkfolioLogo;
