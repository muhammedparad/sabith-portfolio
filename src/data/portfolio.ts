import sabithPortrait from '../assets/sabith-portrait.png';
import sabithAvatar from '../assets/sabith-avatar.png';
import sticker1 from '../assets/sticker-1.svg';
import sticker2 from '../assets/sticker-2.svg';
import sticker3 from '../assets/sticker-3.svg';
import sticker4 from '../assets/sticker-4.svg';
import sticker5 from '../assets/sticker-5.svg';

export interface WorkPiece {
  id: string;
  title: string;
  type?: string;
  client: string;
  year: string;
  description: string;
  /** Optional external or local image URL for this work */
  image?: string;
  tags: string[];
  accentColor: string;
  surfaceColor: string;
  textColor: string;
}

export interface PortfolioCategory {
  id: string;
  name: string;
  description: string;
  subtitle: string;
  year: string;
  /** Optional cover image URL for the WebGL carousel card */
  image?: string;
  accentColor: string;
  surfaceColor: string;
  textColor: string;
  works: WorkPiece[];
}

export interface SocialLink {
  id: 'email' | 'linkedin' | 'x' | 'behance' | 'github' | 'contra';
  label: string;
  href: string;
  external?: boolean;
}

export interface StickerItem {
  id: string;
  src: string;
  alt: string;
}

export interface ExperienceItem {
  id: string;
  period: string;
  role: string;
  company: string;
  location: string;
  summary: string;
  highlights: string[];
}

export interface PortfolioConfig {
  brand: {
    name: string;
    initials: string;
    copyrightYear: string;
    marqueeText: string;
    professionalTitle: string;
    introduction: string;
    about: string;
  };
  admin: {
    email: string;
    password: string;
  };
  profile: {
    portraitUrl: string;
    portraitAlt: string;
    avatarPose1Url: string;
    avatarPose2Url: string;
    avatarAlt: string;
  };
  stickers: StickerItem[];
  skills: string[];
  experiences: ExperienceItem[];
  categories: PortfolioCategory[];
  contact: {
    email: string;
    location: string;
    availability: string;
    socialLinks: SocialLink[];
  };
  ui: {
    navHome: string;
    navPortfolio: string;
    navExperience: string;
    navCta: string;
    experienceHeading: string;
    experienceSubtitle: string;
    nextCategoryAria: string;
    prevCategoryAria: string;
    viewCategoryAriaPrefix: string;
    footerHeading: string;
    emailAriaLabel: string;
    copyrightPrefix: string;
    closeGalleryAria: string;
  };
}

/**
 * Centralized portfolio configuration for Sabith (English-only).
 * Edit any field here (name, portrait, categories, works, skills, links)
 * without touching layout or component files.
 */
export const portfolioConfig: PortfolioConfig = {
  brand: {
    name: 'Muhammad Sabith',
    initials: 'MS',
    copyrightYear: '2026',
    marqueeText: 'SABITH',
    professionalTitle: 'Graphic Designer | Advertising & Print Media Specialist',
    introduction:
      'Creative Graphic Designer with 2 years of experience in graphic design, advertising, print media, and commercial printing operations.',
    about:
      'Skilled in Adobe Photoshop, Adobe Illustrator, CorelDRAW, Adobe PageMaker, CapCut, and Adobe Premiere Pro. Experienced in retail advertising at Lulu Hypermarket (Jeddah), Arabic & Malayalam typesetting (ISM), pre-press preparation, and print-ready artwork. Languages: Malayalam, English, Arabic.',
  },
  admin: {
    email: 'sabithk493@gmail.com',
    password: 'admin123',
  },
  profile: {
    portraitUrl: sabithPortrait,
    portraitAlt: 'Muhammad Sabith portrait',
    avatarPose1Url: sabithAvatar,
    avatarPose2Url: sabithAvatar,
    avatarAlt: 'Muhammad Sabith illustrated avatar',
  },
  stickers: [
    { id: 'smiley', src: sticker1, alt: 'Brand stamp smiley sticker' },
    { id: 'pen-nib', src: sticker2, alt: 'Vector pen nib sticker' },
    {
      id: 'type-swatch',
      src: sticker3,
      alt: 'Typography and CMYK swatch sticker',
    },
    { id: 'coffee', src: sticker4, alt: 'Studio coffee mug sticker' },
    { id: 'spark', src: sticker5, alt: 'Print seal starburst sticker' },
  ],
  skills: [
    'Graphic & Advertising Design',
    'Print Media & Pre-Press',
    'Adobe Photoshop & Illustrator',
    'CorelDRAW & Adobe PageMaker',
    'Premiere Pro & CapCut',
    'Arabic & Malayalam Typesetting',
    'Branding & Packaging',
    'Retail Marketing Collaterals',
  ],
  experiences: [
    {
      id: 'exp-lulu',
      period: 'JEDDAH · SAUDI ARABIA',
      role: 'Graphic Designer',
      company: 'Lulu Hypermarket',
      location: 'Jeddah, Saudi Arabia',
      summary:
        'Created graphic designs, promotional layouts, marketing collaterals, and print-ready visual materials for retail advertising and campaigns while maintaining visual consistency and brand presentation standards.',
      highlights: [
        'Retail Advertising',
        'Promotional Layouts',
        'Print-Ready Artwork',
      ],
    },
    {
      id: 'exp-print-india',
      period: 'INDIA · 2 YRS EXP',
      role: 'Graphic Designer',
      company: 'Printing & Advertising Industry',
      location: 'India',
      summary:
        'Designed brochures, flyers, posters, banners, visiting cards, and promotional materials from initial concept to final production using Photoshop, Illustrator, CorelDRAW, and PageMaker. Coordinated with printing teams for accurate typography, colors, and pre-press production.',
      highlights: [
        'Brochures & Flyers',
        'Posters & Banners',
        'Pre-Press & Printing',
      ],
    },
    {
      id: 'exp-diploma',
      period: '2020 — 2021',
      role: 'Diploma in Graphic Design',
      company: 'Graphic Design & Print Training',
      location: 'Kerala, India',
      summary:
        'Completed formal Diploma in Graphic Design covering commercial print media, visual communication, layout systems, and typography.',
      highlights: ['Diploma in Graphic Design', 'Typography', 'Layout Design'],
    },
  ],
  categories: [
    {
      id: 'poster',
      name: 'Poster',
      subtitle: 'PRINT · ART DIRECTION',
      description:
        'Limited-edition screenprints, cultural exhibition posters, and typographic compositions.',
      year: '2026',
      accentColor: '#D9F24D',
      surfaceColor: '#F5F0E6',
      textColor: '#181311',
      works: [
        {
          id: 'poster-solaris',
          title: 'Solaris Sound Fest',
          type: 'Creative',
          client: 'Solaris Arts',
          year: '2026',
          description:
            'Two-color silkscreen festival poster series built on bold condensed display type and geometric rhythm.',
          tags: ['Screenprint', 'Typography', 'A1 Format'],
          accentColor: '#D9F24D',
          surfaceColor: '#1B3B8B',
          textColor: '#F5F0E6',
        },
        {
          id: 'poster-monolith',
          title: 'Brutalist Forms',
          type: 'Exhibition',
          client: 'Kochi Architecture Week',
          year: '2025',
          description:
            'Exhibition key-visual poster exploring modular Swiss grid tension and architectural silhouettes.',
          tags: ['Exhibition', 'Swiss Grid', 'Print'],
          accentColor: '#181311',
          surfaceColor: '#D9F24D',
          textColor: '#181311',
        },
        {
          id: 'poster-nocturne',
          title: 'Nocturne Jazz Night',
          type: 'Event',
          client: 'Blue Note Collective',
          year: '2025',
          description:
            'High-contrast risograph gig poster with layered halftones and custom expressive lettering.',
          tags: ['Risograph', 'Lettering', 'Event'],
          accentColor: '#D9F24D',
          surfaceColor: '#111318',
          textColor: '#F5F0E6',
        },
        {
          id: 'poster-kinetic',
          title: 'Type in Motion 04',
          type: 'Creative',
          client: 'Self-Initiated',
          year: '2024',
          description:
            'Experimental typographic specimen poster celebrating ultra-condensed headline proportions.',
          tags: ['Type Specimen', 'Poster', 'Editorial'],
          accentColor: '#1B3B8B',
          surfaceColor: '#F5F0E6',
          textColor: '#181311',
        },
      ],
    },
    {
      id: 'branding',
      name: 'Branding',
      subtitle: 'IDENTITY · VISUAL SYSTEMS',
      description:
        'Complete brand identities, custom wordmarks, color architectures, and comprehensive brand guidelines.',
      year: '2026',
      accentColor: '#D9F24D',
      surfaceColor: '#111318',
      textColor: '#F5F0E6',
      works: [
        {
          id: 'brand-koma',
          title: 'Koma Coffee Roasters',
          client: 'Koma Specialty Coffee',
          year: '2026',
          description:
            'Full visual identity, custom logotype, stamp marks, and retail signage for an artisanal roastery.',
          tags: ['Logo Design', 'Brand Book', 'Identity'],
          accentColor: '#D9F24D',
          surfaceColor: '#181311',
          textColor: '#F5F0E6',
        },
        {
          id: 'brand-verge',
          title: 'Verge Contemporary',
          client: 'Verge Art Gallery',
          year: '2025',
          description:
            'Minimalist gallery rebrand featuring dynamic framing rules, exhibition catalogs, and wayfinding.',
          tags: ['Rebrand', 'Wayfinding', 'Art Direction'],
          accentColor: '#1B3B8B',
          surfaceColor: '#F5F0E6',
          textColor: '#181311',
        },
        {
          id: 'brand-forma',
          title: 'Forma Studio',
          client: 'Forma Interior Architects',
          year: '2025',
          description:
            'Editorial monogram, stationery suite, and material specification templates for an architecture firm.',
          tags: ['Monogram', 'Stationery', 'Visual System'],
          accentColor: '#181311',
          surfaceColor: '#D9F24D',
          textColor: '#181311',
        },
        {
          id: 'brand-atelier',
          title: 'Atelier Nori',
          client: 'Nori Ceramics',
          year: '2024',
          description:
            'Earthy, tactile brand system with blind-debossed hangtags and custom seal illustrations.',
          tags: ['Identity', 'Print Collateral', 'Illustration'],
          accentColor: '#D9F24D',
          surfaceColor: '#1B3B8B',
          textColor: '#F5F0E6',
        },
      ],
    },
    {
      id: 'package-designs',
      name: 'Package Designs',
      subtitle: 'PACKAGING · DIELINES',
      description:
        'Tactile product packaging, custom dielines, labels, sleeves, and unboxing experiences built for shelf impact.',
      year: '2025',
      accentColor: '#1B3B8B',
      surfaceColor: '#A9C8FF',
      textColor: '#111318',
      works: [
        {
          id: 'pack-koma-bags',
          title: 'Koma Roast Pouches',
          client: 'Koma Specialty Coffee',
          year: '2026',
          description:
            'Color-coded 250g coffee bags with bold flavor-note typography and matte foil-stamped seals.',
          tags: ['Pouch Design', 'Foil Stamp', 'Typography'],
          accentColor: '#D9F24D',
          surfaceColor: '#1B3B8B',
          textColor: '#F5F0E6',
        },
        {
          id: 'pack-sola-soda',
          title: 'Sola Craft Botanicals',
          client: 'Sola Beverages',
          year: '2025',
          description:
            '330ml aluminum can wrap series with vibrant illustration and high-contrast flavor badges.',
          tags: ['Beverage Can', 'Illustration', '3D Mockup'],
          accentColor: '#181311',
          surfaceColor: '#D9F24D',
          textColor: '#181311',
        },
        {
          id: 'pack-mira-skin',
          title: 'Mira Botanical Care',
          client: 'Mira Apothecary',
          year: '2025',
          description:
            'Minimalist dropper bottle labels and fluted rigid carton boxes with embossed batch numbering.',
          tags: ['Cosmetics', 'Dieline', 'Rigid Box'],
          accentColor: '#1B3B8B',
          surfaceColor: '#F5F0E6',
          textColor: '#181311',
        },
        {
          id: 'pack-cacao',
          title: 'Malabar Single Origin',
          client: 'Malabar Cacao',
          year: '2024',
          description:
            'Fold-out chocolate bar wrapper featuring regional botanical motifs and gold-ink interior stories.',
          tags: ['Food Packaging', 'Pattern', 'Print'],
          accentColor: '#D9F24D',
          surfaceColor: '#111318',
          textColor: '#F5F0E6',
        },
      ],
    },
    {
      id: 'brochures',
      name: 'Brochures',
      subtitle: 'EDITORIAL · MULTI-PAGE',
      description:
        'Multi-page editorial brochures, lookbooks, architectural monographs, and folded print catalogs.',
      year: '2025',
      accentColor: '#D9F24D',
      surfaceColor: '#161B26',
      textColor: '#F5F0E6',
      works: [
        {
          id: 'brochure-forma',
          title: 'Forma Architecture Monograph',
          client: 'Forma Studio',
          year: '2025',
          description:
            '120-page Swiss-bound catalog with uncoated stock transitions and crisp architectural photography grids.',
          tags: ['Editorial', 'Swiss Binding', '120 Pages'],
          accentColor: '#D9F24D',
          surfaceColor: '#181311',
          textColor: '#F5F0E6',
        },
        {
          id: 'brochure-meridian',
          title: 'Meridian Resort Lookbook',
          client: 'Meridian Hospitality',
          year: '2025',
          description:
            'Gatefold hospitality brochure pairing warm editorial serif headlines with generous white space.',
          tags: ['Gatefold', 'Lookbook', 'Print Production'],
          accentColor: '#1B3B8B',
          surfaceColor: '#F5F0E6',
          textColor: '#181311',
        },
        {
          id: 'brochure-techsummit',
          title: 'Annual Design Report',
          client: 'Craft Guild',
          year: '2024',
          description:
            'Tri-fold and saddle-stitched annual impact report with custom infographics and CMYK spot accents.',
          tags: ['Infographics', 'Saddle Stitch', 'Layout'],
          accentColor: '#181311',
          surfaceColor: '#D9F24D',
          textColor: '#181311',
        },
        {
          id: 'brochure-verge',
          title: 'Verge Autumn Catalog',
          client: 'Verge Art Gallery',
          year: '2024',
          description:
            'Curated exhibition guide with French-fold pages, artist essays, and bilingual typographic hierarchy.',
          tags: ['Exhibition Guide', 'Typography', 'Print'],
          accentColor: '#D9F24D',
          surfaceColor: '#1B3B8B',
          textColor: '#F5F0E6',
        },
      ],
    },
    {
      id: 'flyers',
      name: 'Flyers',
      subtitle: 'PROMOTIONAL · HANDOUTS',
      description:
        'Punchy event flyers, product launch handouts, club nights, and high-impact promotional print pieces.',
      year: '2024',
      accentColor: '#181311',
      surfaceColor: '#D9F24D',
      textColor: '#181311',
      works: [
        {
          id: 'flyer-pulse',
          title: 'Pulse Club Night',
          client: 'Pulse Records',
          year: '2026',
          description:
            'Double-sided A5 club flyer with high-energy condensed type and neon spot-ink accents.',
          tags: ['A5 Flyer', 'Spot Color', 'Music'],
          accentColor: '#D9F24D',
          surfaceColor: '#111318',
          textColor: '#F5F0E6',
        },
        {
          id: 'flyer-market',
          title: 'Sunday Makers Market',
          client: 'Kochi Indie Market',
          year: '2025',
          description:
            'Playful illustrated street flyer featuring custom stickers, map icons, and bold date callouts.',
          tags: ['Illustration', 'Community', 'Print'],
          accentColor: '#1B3B8B',
          surfaceColor: '#F5F0E6',
          textColor: '#181311',
        },
        {
          id: 'flyer-launch',
          title: 'Koma Cold Brew Drop',
          client: 'Koma Specialty Coffee',
          year: '2025',
          description:
            'Countertop promo card and perforated loyalty flyer designed for instant visual recall.',
          tags: ['Promo Card', 'Perforated', 'Retail'],
          accentColor: '#D9F24D',
          surfaceColor: '#1B3B8B',
          textColor: '#F5F0E6',
        },
        {
          id: 'flyer-workshop',
          title: 'Screenprint Workshop',
          client: 'Press & Ink Studio',
          year: '2024',
          description:
            'Bold typographic handout for a weekend printmaking intensive with clean schedule grid.',
          tags: ['Workshop', 'Typography', 'A6 Handout'],
          accentColor: '#181311',
          surfaceColor: '#D9F24D',
          textColor: '#181311',
        },
      ],
    },
  ],
  contact: {
    email: 'sabithk493@gmail.com',
    location: 'Saudi Arabia · +966 57 614 2738',
    availability:
      'Available immediately for Graphic Designer roles across Saudi Arabia, UAE & GCC.',
    socialLinks: [
      {
        id: 'email',
        label: 'Send me an email',
        href: 'mailto:sabithk493@gmail.com',
        external: false,
      },
      {
        id: 'linkedin',
        label: 'LinkedIn',
        href: 'https://www.linkedin.com',
        external: true,
      },
      {
        id: 'x',
        label: 'X (Twitter)',
        href: 'https://x.com',
        external: true,
      },
      {
        id: 'behance',
        label: 'Behance',
        href: 'https://www.behance.net',
        external: true,
      },
    ],
  },
  ui: {
    navHome: 'Home',
    navPortfolio: 'Portfolio',
    navExperience: 'Experience',
    navCta: "Let's talk",
    experienceHeading: 'My Experiences',
    experienceSubtitle: 'TIMELINE · CAREER',
    nextCategoryAria: 'Next category',
    prevCategoryAria: 'Previous category',
    viewCategoryAriaPrefix: 'View works in',
    footerHeading: "Let's talk!",
    emailAriaLabel: 'Send me an email',
    copyrightPrefix: '©',
    closeGalleryAria: 'Close works gallery',
  },
};
