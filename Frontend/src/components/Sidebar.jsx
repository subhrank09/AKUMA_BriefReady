import { useLocation, NavLink } from "react-router-dom";
import logo from '../assets/logo.png';

const cls = (...classes) => classes.filter(Boolean).join(" ");

const routes = [
  { path: "/new-analysis", label: "New Analysis" },
  { path: "/analysis", label: "Analysis Dashboard" },
  { path: "/review", label: "Review & Edit" },
  { path: "/final", label: "Final Brief & Share" },
];

export default function Sidebar({ isOpen, onClose }) {
  const location = useLocation();

  return (
    <>
      <aside
        className={cls("sidebar", isOpen ? "sidebar--open" : "")}
        aria-label="Main navigation"
      >
        <div className="sidebar__brand">
          <svg
            width="24"
            height="24"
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
          <img src={logo} alt="BriefReady" className="br-logo-img" />
        </div>

        <nav className="sidebar__nav">
          {routes.map((route) => {
            const isActive = location.pathname === route.path;
            return (
              <NavLink
                key={route.path}
                to={route.path}
                className={({ isActive: active }) =>
                  cls("sidebar__item", active && "sidebar__item--active")
                }
              >
                {route.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar__footer">
          BriefReady v1.0.0 &mdash; Frontend
        </div>
      </aside>

      {isOpen && (
        <div
          className="sidebar__backdrop sidebar__backdrop--open"
          aria-hidden="true"
          onClick={onClose}
        />
      )}
    </>
  );
}
