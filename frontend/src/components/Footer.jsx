export default function Footer() {
  return (
    <footer className="footer" aria-label="Footer">
      <div className="footer__inner">
        <div className="footer__brand">
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 2L2 7l10 5 10-5-10-5z" />
            <path d="M2 17l10 5 10-5" />
            <path d="M2 12l10 5 10-5" />
          </svg>
          <mark>Brief<span>Ready</span></mark>
        </div>
        <div className="footer__text">
          &copy; {new Date().getFullYear()} BriefReady. Frontend demo &mdash; mock data layer.
        </div>
        <div className="footer__links">
          <a href="#">Privacy</a>
          <a href="#">Terms</a>
          <a href="#">Status</a>
        </div>
      </div>
    </footer>
  );
}
