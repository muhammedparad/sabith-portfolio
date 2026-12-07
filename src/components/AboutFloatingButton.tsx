import { useEffect, useState } from 'react';
import { portfolioConfig as defaultConfig } from '../data/portfolio';
import { usePortfolio } from '../data/portfolioContext';

interface AboutFloatingButtonProps {
  onNavigate?: (path: string) => void;
}

export function AboutFloatingButton({ onNavigate }: AboutFloatingButtonProps) {
  const { config } = usePortfolio();
  const { brand, profile, skills, contact } = config;
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        className="mdl-about-fab"
        onClick={() => setOpen(true)}
        aria-label={`About ${brand.name}`}
      >
        <span className="mdl-about-fab-dot" aria-hidden="true" />
        <span>About Me</span>
      </button>

      {open && (
        <div
          className="mdl-lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="mdl-about-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div className="mdl-about-dialog">
            <div className="mdl-lightbox-topbar">
              <span className="mdl-gallery-meta">
                ABOUT · {contact.location}
              </span>
              <button
                type="button"
                className="mdl-wc-btn mdl-wc-btn-primary mdl-lightbox-close"
                onClick={() => setOpen(false)}
                aria-label="Close about dialog"
              >
                ✕
              </button>
            </div>

            <div className="mdl-about-head">
              <img
                src={profile.avatarPose1Url}
                alt={profile.avatarAlt}
                className="mdl-about-avatar"
                onError={(e) => {
                  const img = e.currentTarget;
                  if (img.src !== defaultConfig.profile.avatarPose1Url) {
                    img.src = defaultConfig.profile.avatarPose1Url;
                  }
                }}
              />
              <div className="mdl-about-identity">
                <h2 id="mdl-about-title" className="mdl-about-name">
                  {brand.name}
                </h2>
                <p className="mdl-about-role">{brand.professionalTitle}</p>
              </div>
            </div>

            <p className="mdl-about-lead">{brand.introduction}</p>
            <p className="mdl-about-body">{brand.about}</p>

            {skills.length > 0 && (
              <div className="mdl-about-skills-wrap">
                <span className="mdl-gallery-meta">DISCIPLINES &amp; SKILLS</span>
                <div className="mdl-work-card-tags">
                  {skills.map((skill) => (
                    <span key={skill} className="mdl-work-card-tag is-type">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="mdl-about-actions">
              <a
                href={`mailto:${contact.email}`}
                className="mdl-admin-btn-primary"
              >
                Let&apos;s talk →
              </a>
              <button
                type="button"
                className="mdl-admin-btn-ghost"
                onClick={() => {
                  setOpen(false);
                  if (onNavigate) {
                    onNavigate('/#experience');
                  } else {
                    document
                      .getElementById('experience')
                      ?.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
              >
                View Experiences
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
