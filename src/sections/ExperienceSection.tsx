import type { CSSProperties } from 'react';
import { usePortfolio } from '../data/portfolioContext';
import { useScrollReveal } from '../hooks/useScrollReveal';

export function ExperienceSection() {
  const { config } = usePortfolio();
  const { experiences, ui } = config;
  const { ref: sectionRef, visible } = useScrollReveal<HTMLElement>(0.1);

  if (experiences.length === 0) return null;

  return (
    <section
      ref={sectionRef}
      id="experience"
      className={`mdl-exp-section mdl-reveal-group ${visible ? 'is-revealed' : ''}`}
      aria-label={ui.experienceHeading}
    >
      <div className="mdl-exp-inner">
        <header
          className="mdl-exp-header mdl-reveal-item"
          style={{ '--reveal-delay': '0ms' } as CSSProperties}
        >
          <span className="mdl-exp-subtitle">{ui.experienceSubtitle}</span>
          <h2 className="mdl-exp-heading">{ui.experienceHeading}</h2>
        </header>

        <ol className="mdl-timeline">
          {experiences.map((exp, idx) => (
            <li
              key={exp.id}
              className="mdl-timeline-item mdl-reveal-item"
              style={
                {
                  '--reveal-delay': `${Math.min(idx * 90, 450)}ms`,
                } as CSSProperties
              }
            >
              <div className="mdl-timeline-rail" aria-hidden="true">
                <span className="mdl-timeline-dot" />
              </div>

              <div className="mdl-timeline-card">
                <div className="mdl-timeline-top">
                  <span className="mdl-timeline-period">{exp.period}</span>
                  <span className="mdl-timeline-location">{exp.location}</span>
                </div>

                <div className="mdl-timeline-role-row">
                  <h3 className="mdl-timeline-role">{exp.role}</h3>
                  <span className="mdl-timeline-company">{exp.company}</span>
                </div>

                <p className="mdl-timeline-summary">{exp.summary}</p>

                {exp.highlights.length > 0 && (
                  <div className="mdl-timeline-tags">
                    {exp.highlights.map((tag) => (
                      <span key={tag} className="mdl-timeline-tag">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
