import { useEffect, useState, type CSSProperties } from 'react';
import { portfolioConfig as defaultConfig } from '../data/portfolio';
import { usePortfolio } from '../data/portfolioContext';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { SocialIcon } from '../components/SocialIcons';

interface FooterSectionProps {
  onNavigate?: (path: string) => void;
}

export function FooterSection({ onNavigate }: FooterSectionProps) {
  const { config } = usePortfolio();
  const { brand, profile, contact, ui } = config;
  const { ref: footerRef, visible } = useScrollReveal<HTMLElement>(0.14);
  const [poseIndex, setPoseIndex] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      setPoseIndex((prev) => (prev === 0 ? 1 : 0));
    }, 1600);
    return () => window.clearInterval(timer);
  }, []);

  const avatarSrc =
    poseIndex === 0 ? profile.avatarPose1Url : profile.avatarPose2Url;

  return (
    <footer
      ref={footerRef}
      className={`mdl-footer mdl-reveal-group ${visible ? 'is-revealed' : ''}`}
    >
      <div className="mdl-ft-top">
        <div className="mdl-ft-brand-group">
          <img
            src={avatarSrc}
            alt={profile.avatarAlt}
            className="mdl-ft-avatar mdl-reveal-pop"
            style={{ '--reveal-delay': '40ms' } as CSSProperties}
            decoding="async"
            onError={(e) => {
              const img = e.currentTarget;
              if (img.src !== defaultConfig.profile.avatarPose1Url) {
                img.src = defaultConfig.profile.avatarPose1Url;
              }
            }}
            draggable={false}
          />

          <div
            className="mdl-ft-cta-wrap mdl-reveal-item"
            style={{ '--reveal-delay': '110ms' } as CSSProperties}
          >
            <a
              href={`mailto:${contact.email}`}
              className="mdl-ft-heading-link"
              aria-label={ui.emailAriaLabel}
              title={ui.emailAriaLabel}
            >
              {ui.footerHeading}
            </a>
            <p className="mdl-ft-tagline">{contact.availability}</p>
          </div>
        </div>

        <div
          className="mdl-ft-socials mdl-reveal-item"
          style={{ '--reveal-delay': '180ms' } as CSSProperties}
        >
          {contact.socialLinks.map((social) => (
            <a
              key={social.id}
              href={social.href}
              className="mdl-ft-icon"
              aria-label={social.label}
              title={social.label}
              target={social.external ? '_blank' : undefined}
              rel={social.external ? 'noopener noreferrer' : undefined}
            >
              <SocialIcon id={social.id} />
            </a>
          ))}
        </div>
      </div>

      <div
        className="mdl-ft-bottom mdl-reveal-item"
        style={{ '--reveal-delay': '240ms' } as CSSProperties}
      >
        <span>
          {ui.copyrightPrefix} {brand.copyrightYear} {brand.name}
        </span>
        <div className="mdl-ft-bottom-right">
          <span>{contact.location}</span>
          {onNavigate && (
            <a
              href="/admin"
              className="mdl-ft-admin-link"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/admin');
              }}
            >
              Admin
            </a>
          )}
        </div>
      </div>
    </footer>
  );
}
