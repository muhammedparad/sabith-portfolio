import { usePortfolio } from '../data/portfolioContext';

interface AboutFloatingButtonProps {
  onNavigate: (path: string) => void;
}

export function AboutFloatingButton({ onNavigate }: AboutFloatingButtonProps) {
  const { config } = usePortfolio();

  return (
    <a
      href="/about"
      className="mdl-about-fab"
      onClick={(e) => {
        e.preventDefault();
        onNavigate('/about');
      }}
      aria-label={`About ${config.brand.name}`}
    >
      <span className="mdl-about-fab-dot" aria-hidden="true" />
      <span>About Me</span>
    </a>
  );
}
