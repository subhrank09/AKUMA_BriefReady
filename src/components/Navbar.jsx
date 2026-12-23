import { Menu, MoreHorizontal } from "lucide-react";
import logo from "../assets/logo.png";

export default function Navbar({ title, onMenu, isMenuOpen }) {
  const handleBrandKeyDown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onMenu?.();
    }
  };

  return (
    <nav className="navbar" aria-label="Primary navigation">
      <div className="navbar__inner">
        <div
          className="navbar__brand"
          onClick={onMenu}
          onKeyDown={handleBrandKeyDown}
          role="button"
          tabIndex={0}
          style={{ cursor: "pointer" }}
        >
          <img src={logo} alt="BriefReady" className="br-logo-img" />
          <span>BriefReady</span>
        </div>

        {title && <h2 className="navbar__title">{title}</h2>}

        <div className="navbar__actions">
          <button
            type="button"
            className="navbar__burger"
            onClick={onMenu}
            aria-expanded={isMenuOpen}
            aria-label="Toggle menu"
          >
            <Menu width="20" height="20" strokeWidth="2" />
            <span className="navbar__burger-text">Menu</span>
          </button>

          <button
            type="button"
            className="btn btn--ghost btn--sm"
            aria-label="More options"
          >
            <MoreHorizontal width="18" height="18" strokeWidth="2" />
          </button>
        </div>
      </div>
    </nav>
  );
}