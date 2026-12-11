import type { CSSProperties } from 'react';
import { portfolioConfig as defaultConfig } from '../data/portfolio';
import { usePortfolio } from '../data/portfolioContext';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { FooterSection } from '../sections/FooterSection';

interface AboutPageProps {
  onNavigate: (path: string) => void;
}

const CORE_SKILLS_CV = [
  'Graphic Design',
  'Advertising Design',
  'Print Media Design',
  'Printing & Production',
  'Promotional Materials',
  'Marketing Collaterals',
  'Branding Design',
  'Creative Artwork',
  'Layout Design',
  'Visual Communication',
  'Typography',
  'Image Editing',
  'Color Correction',
  'Pre-Press Preparation',
  'Print-Ready Artwork',
  'Digital Illustration',
  'Arabic Typesetting',
  'Malayalam Typesetting',
  'Retail Advertising',
  'Video Editing',
  'Client Coordination',
  'Time Management',
  'Attention to Detail',
  'Creative Problem Solving',
];

const TECHNICAL_TOOLS_CV = [
  'Adobe Photoshop',
  'Adobe Illustrator',
  'CorelDRAW',
  'Adobe PageMaker',
  'Adobe Premiere Pro',
  'CapCut',
  'ISM Malayalam',
  'ISM Arabic',
];

const LULU_BULLETS = [
  'Created graphic designs and advertising materials to support retail promotions, marketing campaigns, and business communication requirements.',
  'Designed promotional layouts, marketing collaterals, and visual materials for retail advertising activities.',
  'Developed creative artwork while maintaining visual consistency, layout accuracy, and brand presentation standards.',
  'Prepared and modified design files according to advertising and printing requirements.',
  'Handled graphic design and printing-related assignments to support promotional and operational activities.',
  'Used graphic design software to develop, edit, and finalize creative materials.',
];

const INDIA_PRINT_BULLETS = [
  'Designed brochures, flyers, posters, banners, visiting cards, and promotional materials for various commercial requirements.',
  'Created advertising layouts, marketing materials, and creative artwork based on customer requirements.',
  'Prepared print-ready designs while maintaining accuracy in typography, colors, dimensions, and layout specifications.',
  'Managed graphic design, advertising artwork, and printing-related assignments from initial design to final production.',
  'Utilized Adobe Photoshop, Adobe Illustrator, CorelDRAW, and Adobe PageMaker for creative design and artwork development.',
  'Coordinated with printing teams to ensure proper artwork preparation and smooth printing production.',
  'Revised and refined designs based on customer feedback while meeting project deadlines.',
  'Managed multiple creative assignments while maintaining design quality and consistency.',
];

export function AboutPage({ onNavigate }: AboutPageProps) {
  const { config } = usePortfolio();
  const { brand, profile, contact, ui } = config;
  const { ref: skillsRef, visible: skillsVisible } =
    useScrollReveal<HTMLElement>(0.08);
  const { ref: expRef, visible: expVisible } =
    useScrollReveal<HTMLElement>(0.08);

  return (
    <div className="mdl-about-page">
      <header className="mdl-cat-topbar mdl-about-topbar">
        <a
          href="/"
          className="mdl-brand"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
        >
          {brand.initials} ©{brand.copyrightYear}
        </a>

        <div className="mdl-cat-topbar-actions">
          <a
            href="/"
            className="mdl-nav-link"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
          >
            ← Back to {ui.navHome}
          </a>
          <a
            href="/#work"
            className="mdl-nav-link"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/#work');
            }}
          >
            {ui.navPortfolio}
          </a>
          <a href={`mailto:${contact.email}`} className="mdl-nav-cta">
            {ui.navCta}
          </a>
        </div>
      </header>

      <main>
        {/* Editorial Hero Band */}
        <section className="mdl-about-hero">
          <div className="mdl-about-hero-inner">
            <div className="mdl-about-hero-copy">
              <span
                className="mdl-gallery-meta mdl-about-stagger"
                style={{ '--stagger': '40ms' } as CSSProperties}
              >
                ABOUT ME · {contact.location}
              </span>
              <h1
                className="mdl-about-page-title mdl-about-stagger-title"
                style={{ '--stagger': '90ms' } as CSSProperties}
              >
                {brand.name}
              </h1>
              <p
                className="mdl-about-page-role mdl-about-stagger"
                style={{ '--stagger': '160ms' } as CSSProperties}
              >
                {brand.professionalTitle}
              </p>
              <p
                className="mdl-about-page-summary mdl-about-stagger"
                style={{ '--stagger': '220ms' } as CSSProperties}
              >
                {brand.introduction}
              </p>
              <p
                className="mdl-about-page-bio mdl-about-stagger"
                style={{ '--stagger': '280ms' } as CSSProperties}
              >
                Experienced in creating promotional materials, marketing
                collaterals, branding designs, and print-ready artwork for
                business and retail requirements. Exposed to the Saudi Arabian
                work environment at Lulu Hypermarket, Jeddah, and seeking
                Graphic Designer opportunities across Saudi Arabia, UAE, and GCC
                countries.
              </p>

              <div
                className="mdl-about-hero-actions mdl-about-stagger"
                style={{ '--stagger': '340ms' } as CSSProperties}
              >
                <a
                  href={`mailto:${contact.email}`}
                  className="mdl-admin-btn-primary"
                >
                  Email {contact.email} →
                </a>
                <a href="tel:+966576142738" className="mdl-admin-btn-ghost">
                  Call +966 57 614 2738
                </a>
                <a
                  href="/#work"
                  className="mdl-admin-btn-ghost"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/#work');
                  }}
                >
                  Explore Works
                </a>
              </div>
            </div>

            <div
              className="mdl-about-hero-media mdl-about-stagger-card"
              style={{ '--stagger': '180ms' } as CSSProperties}
            >
              <div className="mdl-about-portrait-card">
                <img
                  src={profile.portraitUrl}
                  alt={profile.portraitAlt}
                  className="mdl-about-portrait-img"
                  onError={(e) => {
                    const img = e.currentTarget;
                    if (img.src !== defaultConfig.profile.portraitUrl) {
                      img.src = defaultConfig.profile.portraitUrl;
                    }
                  }}
                />
                <img
                  src={profile.avatarPose1Url}
                  alt={profile.avatarAlt}
                  className="mdl-about-badge-avatar"
                  onError={(e) => {
                    const img = e.currentTarget;
                    if (img.src !== defaultConfig.profile.avatarPose1Url) {
                      img.src = defaultConfig.profile.avatarPose1Url;
                    }
                  }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Core Skills & Technical Software */}
        <section
          ref={skillsRef}
          className={`mdl-about-section mdl-reveal-group ${
            skillsVisible ? 'is-revealed' : ''
          }`}
        >
          <div className="mdl-about-container">
            <div
              className="mdl-about-two-col mdl-reveal-item"
              style={{ '--reveal-delay': '0ms' } as CSSProperties}
            >
              <div className="mdl-about-panel">
                <span className="mdl-gallery-meta">DISCIPLINES</span>
                <h2 className="mdl-about-h2">Core Skills</h2>
                <div className="mdl-about-pill-grid">
                  {CORE_SKILLS_CV.map((skill, idx) => (
                    <span
                      key={skill}
                      className="mdl-work-card-tag mdl-about-skill-chip"
                      style={{ '--chip-delay': `${idx * 22}ms` } as CSSProperties}
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mdl-about-panel">
                <span className="mdl-gallery-meta">SOFTWARE &amp; TOOLS</span>
                <h2 className="mdl-about-h2">Technical Stack</h2>
                <div className="mdl-about-pill-grid">
                  {TECHNICAL_TOOLS_CV.map((tool, idx) => (
                    <span
                      key={tool}
                      className="mdl-work-card-tag is-type mdl-about-skill-chip"
                      style={{ '--chip-delay': `${idx * 35}ms` } as CSSProperties}
                    >
                      {tool}
                    </span>
                  ))}
                </div>

                <div className="mdl-about-meta-cards">
                  <div className="mdl-about-meta-box">
                    <span className="mdl-gallery-meta">LANGUAGES</span>
                    <p>Malayalam · English · Arabic</p>
                  </div>
                  <div className="mdl-about-meta-box">
                    <span className="mdl-gallery-meta">NATIONALITY</span>
                    <p>Indian</p>
                  </div>
                  <div className="mdl-about-meta-box">
                    <span className="mdl-gallery-meta">AVAILABILITY</span>
                    <p>Immediate (Saudi Arabia · UAE · GCC)</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Detailed Professional Experience & Education */}
        <section
          ref={expRef}
          className={`mdl-about-section mdl-about-section-alt mdl-reveal-group ${
            expVisible ? 'is-revealed' : ''
          }`}
        >
          <div className="mdl-about-container">
            <div
              className="mdl-reveal-item"
              style={{ '--reveal-delay': '0ms' } as CSSProperties}
            >
              <span className="mdl-gallery-meta">CAREER HISTORY</span>
              <h2 className="mdl-about-h2-lg">Professional Experience</h2>
            </div>

            <div className="mdl-about-exp-grid">
              <article
                className="mdl-about-exp-card mdl-reveal-item"
                style={{ '--reveal-delay': '80ms' } as CSSProperties}
              >
                <div className="mdl-timeline-top">
                  <span className="mdl-timeline-period">
                    JEDDAH · SAUDI ARABIA
                  </span>
                  <span className="mdl-timeline-location">Lulu Hypermarket</span>
                </div>
                <h3 className="mdl-timeline-role">Graphic Designer</h3>
                <ul className="mdl-about-bullets">
                  {LULU_BULLETS.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>

              <article
                className="mdl-about-exp-card mdl-reveal-item"
                style={{ '--reveal-delay': '160ms' } as CSSProperties}
              >
                <div className="mdl-timeline-top">
                  <span className="mdl-timeline-period">INDIA · 2 YEARS</span>
                  <span className="mdl-timeline-location">
                    Printing &amp; Advertising Industry
                  </span>
                </div>
                <h3 className="mdl-timeline-role">Graphic Designer</h3>
                <ul className="mdl-about-bullets">
                  {INDIA_PRINT_BULLETS.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
            </div>

            <div
              className="mdl-about-edu-wrap mdl-reveal-item"
              style={{ '--reveal-delay': '220ms' } as CSSProperties}
            >
              <span className="mdl-gallery-meta">ACADEMIC BACKGROUND</span>
              <h2 className="mdl-about-h2-lg">Education</h2>
              <div className="mdl-about-edu-grid">
                <div className="mdl-about-edu-card">
                  <span className="mdl-timeline-period">2020 — 2021</span>
                  <h3>Diploma in Graphic Design</h3>
                  <p>Commercial Print Media, Typography &amp; Visual Design</p>
                </div>
                <div className="mdl-about-edu-card">
                  <span className="mdl-timeline-period">HIGHER SECONDARY</span>
                  <h3>Plus Two</h3>
                  <p>Board of Higher Secondary Education, Kerala State</p>
                </div>
                <div className="mdl-about-edu-card">
                  <span className="mdl-timeline-period">SECONDARY</span>
                  <h3>SSLC</h3>
                  <p>Board of Secondary Education, Kerala State</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <FooterSection onNavigate={onNavigate} />
    </div>
  );
}
