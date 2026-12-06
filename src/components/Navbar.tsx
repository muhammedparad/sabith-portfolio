import { usePortfolio } from '../data/portfolioContext';

export function Navbar() {
  const { config } = usePortfolio();
  const { brand, contact, ui } = config;

  return (
    <header className="mdl-navbar">
      <div className="mdl-nav-left">
        <a href="#hero" className="mdl-brand">
          {brand.initials} ©{brand.copyrightYear}
        </a>
      </div>

      <nav aria-label="Main" className="mdl-nav">
        <a href="#hero" className="mdl-nav-link">
          {ui.navHome}
        </a>
        <a href="#work" className="mdl-nav-link">
          {ui.navPortfolio}
        </a>
        <a href="#experience" className="mdl-nav-link">
          {ui.navExperience}
        </a>
        <a href={`mailto:${contact.email}`} className="mdl-nav-cta">
          {ui.navCta}
        </a>
      </nav>
    </header>
  );
}
