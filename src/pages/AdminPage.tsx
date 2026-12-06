import { useState, type ChangeEvent, type FormEvent } from 'react';
import type {
  ExperienceItem,
  PortfolioCategory,
  SocialLink,
  StickerItem,
  WorkPiece,
} from '../data/portfolio';
import { usePortfolio } from '../data/portfolioContext';

interface AdminPageProps {
  onNavigate: (path: string) => void;
}

type AdminTab =
  | 'brand'
  | 'categories'
  | 'works'
  | 'experience'
  | 'contact'
  | 'stickers'
  | 'ui';

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function readFileAsDataUrl(
  file: File,
  onDone: (dataUrl: string) => void
): void {
  const reader = new FileReader();
  reader.onload = () => {
    if (typeof reader.result === 'string') {
      onDone(reader.result);
    }
  };
  reader.readAsDataURL(file);
}

const ADMIN_AUTH_KEY = 'sabith-admin-auth';

export function AdminPage({ onNavigate }: AdminPageProps) {
  const {
    config,
    syncState,
    syncNote,
    updateConfig,
    resetConfig,
    exportConfigJson,
    importConfigJson,
  } = usePortfolio();

  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    try {
      return sessionStorage.getItem(ADMIN_AUTH_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [tab, setTab] = useState<AdminTab>('brand');
  const [selectedCategoryId, setSelectedCategoryId] = useState(
    () => config.categories[0]?.id ?? ''
  );
  const [statusMsg, setStatusMsg] = useState<string>('All changes saved');
  const [newSkill, setNewSkill] = useState('');

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    const emailOk =
      loginEmail.trim().toLowerCase() === config.admin.email.trim().toLowerCase();
    const passOk = loginPassword === config.admin.password;
    if (!emailOk || !passOk) {
      setLoginError('Invalid admin email or password.');
      return;
    }
    setLoginError('');
    try {
      sessionStorage.setItem(ADMIN_AUTH_KEY, '1');
    } catch {
      // ignore
    }
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    try {
      sessionStorage.removeItem(ADMIN_AUTH_KEY);
    } catch {
      // ignore
    }
    setIsAuthenticated(false);
    setLoginPassword('');
  };

  if (!isAuthenticated) {
    return (
      <div className="mdl-admin-page">
        <header className="mdl-cat-topbar">
          <a
            href="/"
            className="mdl-brand"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
          >
            {config.brand.initials} ©{config.brand.copyrightYear}
          </a>
          <a
            href="/"
            className="mdl-nav-cta"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
          >
            View Live Site →
          </a>
        </header>

        <main className="mdl-admin-login-wrap">
          <form className="mdl-admin-login-card" onSubmit={handleLogin}>
            <span className="mdl-admin-badge">ADMIN ACCESS</span>
            <h1 className="mdl-admin-h1">Sign In</h1>

            <label className="mdl-admin-field">
              <span>Admin Email</span>
              <input
                type="email"
                required
                autoComplete="username"
                placeholder="sabithk493@gmail.com"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
              />
            </label>

            <label className="mdl-admin-field">
              <span>Password</span>
              <input
                type="password"
                required
                autoComplete="current-password"
                placeholder="••••••••"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
              />
            </label>

            {loginError && <p className="mdl-admin-error">{loginError}</p>}

            <button type="submit" className="mdl-admin-btn-primary">
              Sign In to Admin →
            </button>
          </form>
        </main>
      </div>
    );
  }

  const flashStatus = (msg: string) => {
    setStatusMsg(msg);
  };

  // Ensure selectedCategoryId stays valid
  const activeCat =
    config.categories.find((c) => c.id === selectedCategoryId) ??
    config.categories[0] ??
    null;

  // ---- Brand & Profile helpers ----
  const updateBrand = (key: keyof typeof config.brand, value: string) => {
    updateConfig((prev) => ({
      ...prev,
      brand: { ...prev.brand, [key]: value },
    }));
    flashStatus('Brand updated');
  };

  const updateProfile = (key: keyof typeof config.profile, value: string) => {
    updateConfig((prev) => ({
      ...prev,
      profile: { ...prev.profile, [key]: value },
    }));
    flashStatus('Profile updated');
  };

  const handleAddSkill = () => {
    const trimmed = newSkill.trim();
    if (!trimmed) return;
    updateConfig((prev) => ({
      ...prev,
      skills: [...prev.skills, trimmed],
    }));
    setNewSkill('');
    flashStatus('Skill added');
  };

  const handleRemoveSkill = (idx: number) => {
    updateConfig((prev) => ({
      ...prev,
      skills: prev.skills.filter((_, i) => i !== idx),
    }));
    flashStatus('Skill removed');
  };

  // ---- Categories CRUD ----
  const handleAddCategory = () => {
    const num = config.categories.length + 1;
    const name = `New Category ${num}`;
    const id = `${slugify(name)}-${Date.now().toString().slice(-4)}`;
    const newCat: PortfolioCategory = {
      id,
      name,
      subtitle: 'GRAPHIC DESIGN',
      description: 'Describe this portfolio category.',
      year: String(new Date().getFullYear()),
      accentColor: '#D9F24D',
      surfaceColor: '#181311',
      textColor: '#F5F0E6',
      works: [],
    };
    updateConfig((prev) => ({
      ...prev,
      categories: [...prev.categories, newCat],
    }));
    setSelectedCategoryId(id);
    flashStatus('Category created');
  };

  const handleUpdateCategory = (
    catId: string,
    patch: Partial<PortfolioCategory>
  ) => {
    updateConfig((prev) => ({
      ...prev,
      categories: prev.categories.map((c) =>
        c.id === catId ? { ...c, ...patch } : c
      ),
    }));
    flashStatus('Category saved');
  };

  const handleMoveCategory = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= config.categories.length) return;
    updateConfig((prev) => {
      const list = [...prev.categories];
      const [item] = list.splice(idx, 1);
      list.splice(nextIdx, 0, item);
      return { ...prev, categories: list };
    });
    flashStatus('Category order updated');
  };

  const handleDeleteCategory = (catId: string) => {
    updateConfig((prev) => ({
      ...prev,
      categories: prev.categories.filter((c) => c.id !== catId),
    }));
    flashStatus('Category deleted');
  };

  // ---- Works CRUD ----
  const handleAddWork = (catId: string) => {
    const work: WorkPiece = {
      id: `work-${Date.now()}`,
      title: 'New Work Piece',
      type: 'Creative',
      client: 'Client Name',
      year: String(new Date().getFullYear()),
      description: 'Short description of the design work.',
      tags: ['Graphic Design', 'Print'],
      accentColor: '#D9F24D',
      surfaceColor: '#1B3B8B',
      textColor: '#F5F0E6',
    };
    updateConfig((prev) => ({
      ...prev,
      categories: prev.categories.map((c) =>
        c.id === catId ? { ...c, works: [...c.works, work] } : c
      ),
    }));
    flashStatus('Work added');
  };

  const handleUpdateWork = (
    catId: string,
    workId: string,
    patch: Partial<WorkPiece>
  ) => {
    updateConfig((prev) => ({
      ...prev,
      categories: prev.categories.map((c) =>
        c.id === catId
          ? {
              ...c,
              works: c.works.map((w) =>
                w.id === workId ? { ...w, ...patch } : w
              ),
            }
          : c
      ),
    }));
    flashStatus('Work updated');
  };

  const handleDeleteWork = (catId: string, workId: string) => {
    updateConfig((prev) => ({
      ...prev,
      categories: prev.categories.map((c) =>
        c.id === catId
          ? { ...c, works: c.works.filter((w) => w.id !== workId) }
          : c
      ),
    }));
    flashStatus('Work deleted');
  };

  const handleMoveWork = (catId: string, idx: number, dir: -1 | 1) => {
    updateConfig((prev) => ({
      ...prev,
      categories: prev.categories.map((c) => {
        if (c.id !== catId) return c;
        const nextIdx = idx + dir;
        if (nextIdx < 0 || nextIdx >= c.works.length) return c;
        const list = [...c.works];
        const [item] = list.splice(idx, 1);
        list.splice(nextIdx, 0, item);
        return { ...c, works: list };
      }),
    }));
    flashStatus('Work reordered');
  };

  // ---- Experience Timeline CRUD ----
  const handleAddExperience = () => {
    const item: ExperienceItem = {
      id: `exp-${Date.now()}`,
      period: `${new Date().getFullYear()} — PRESENT`,
      role: 'Graphic Designer',
      company: 'Studio Name',
      location: 'Remote',
      summary: 'Describe your role, creative direction, and key deliverables.',
      highlights: ['Branding', 'Print'],
    };
    updateConfig((prev) => ({
      ...prev,
      experiences: [item, ...prev.experiences],
    }));
    flashStatus('Experience added');
  };

  const handleUpdateExperience = (
    expId: string,
    patch: Partial<ExperienceItem>
  ) => {
    updateConfig((prev) => ({
      ...prev,
      experiences: prev.experiences.map((exp) =>
        exp.id === expId ? { ...exp, ...patch } : exp
      ),
    }));
    flashStatus('Experience updated');
  };

  const handleMoveExperience = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= config.experiences.length) return;
    updateConfig((prev) => {
      const list = [...prev.experiences];
      const [item] = list.splice(idx, 1);
      list.splice(nextIdx, 0, item);
      return { ...prev, experiences: list };
    });
    flashStatus('Experience reordered');
  };

  const handleDeleteExperience = (expId: string) => {
    updateConfig((prev) => ({
      ...prev,
      experiences: prev.experiences.filter((exp) => exp.id !== expId),
    }));
    flashStatus('Experience deleted');
  };

  // ---- Contact & Social Links CRUD ----
  const handleAddSocial = () => {
    const newLink: SocialLink = {
      id: 'behance',
      label: 'New Link',
      href: 'https://',
      external: true,
    };
    updateConfig((prev) => ({
      ...prev,
      contact: {
        ...prev.contact,
        socialLinks: [...prev.contact.socialLinks, newLink],
      },
    }));
    flashStatus('Social link added');
  };

  const handleUpdateSocial = (idx: number, patch: Partial<SocialLink>) => {
    updateConfig((prev) => ({
      ...prev,
      contact: {
        ...prev.contact,
        socialLinks: prev.contact.socialLinks.map((s, i) =>
          i === idx ? { ...s, ...patch } : s
        ),
      },
    }));
    flashStatus('Social link updated');
  };

  const handleDeleteSocial = (idx: number) => {
    updateConfig((prev) => ({
      ...prev,
      contact: {
        ...prev.contact,
        socialLinks: prev.contact.socialLinks.filter((_, i) => i !== idx),
      },
    }));
    flashStatus('Social link removed');
  };

  // ---- Stickers CRUD ----
  const handleAddSticker = () => {
    const item: StickerItem = {
      id: `sticker-${Date.now()}`,
      src: config.stickers[0]?.src ?? '',
      alt: 'New graphic sticker',
    };
    updateConfig((prev) => ({
      ...prev,
      stickers: [...prev.stickers, item],
    }));
    flashStatus('Sticker added');
  };

  const handleUpdateSticker = (idx: number, patch: Partial<StickerItem>) => {
    updateConfig((prev) => ({
      ...prev,
      stickers: prev.stickers.map((s, i) =>
        i === idx ? { ...s, ...patch } : s
      ),
    }));
    flashStatus('Sticker updated');
  };

  const handleDeleteSticker = (idx: number) => {
    updateConfig((prev) => ({
      ...prev,
      stickers: prev.stickers.filter((_, i) => i !== idx),
    }));
    flashStatus('Sticker deleted');
  };

  // ---- Backup / Import / Export ----
  const handleExport = () => {
    const json = exportConfigJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sabith-portfolio-config.json';
    a.click();
    URL.revokeObjectURL(url);
    flashStatus('Exported JSON');
  };

  const handleImport = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const res = importConfigJson(reader.result);
        flashStatus(res.ok ? 'Imported JSON' : res.error ?? 'Import failed');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleReplayPreloader = () => {
    try {
      sessionStorage.removeItem('sabith-loaded');
    } catch {
      // ignore
    }
    onNavigate('/');
  };

  return (
    <div className="mdl-admin-page">
      <header className="mdl-cat-topbar">
        <div className="mdl-admin-brand-wrap">
          <a
            href="/"
            className="mdl-brand"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
          >
            {config.brand.initials} ©{config.brand.copyrightYear}
          </a>
          <span className="mdl-admin-badge">ADMIN PANEL</span>
          <span className="mdl-admin-status">
            {statusMsg}
            {syncState === 'synced'
              ? ' · Supabase ✓'
              : syncState === 'syncing'
                ? ' · Syncing...'
                : syncState === 'local-only'
                  ? ` · Local (${syncNote || 'run SQL migration'})`
                  : ''}
          </span>
        </div>

        <div className="mdl-cat-topbar-actions">
          <button
            type="button"
            className="mdl-admin-btn-ghost"
            onClick={handleReplayPreloader}
          >
            Replay Loader
          </button>
          <button
            type="button"
            className="mdl-admin-btn-ghost"
            onClick={handleLogout}
          >
            Sign Out
          </button>
          <a
            href="/"
            className="mdl-nav-cta"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
          >
            View Live Site →
          </a>
        </div>
      </header>

      <div className="mdl-admin-shell">
        <nav className="mdl-admin-tabs" aria-label="Admin sections">
          {(
            [
              ['brand', 'Brand & Profile'],
              ['categories', `Categories (${config.categories.length})`],
              ['works', 'Works CRUD'],
              ['experience', `Experience (${config.experiences.length})`],
              ['contact', 'Contact & Links'],
              ['stickers', `Stickers (${config.stickers.length})`],
              ['ui', 'UI & Backup'],
            ] as [AdminTab, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={`mdl-admin-tab ${tab === id ? 'is-active' : ''}`}
              onClick={() => setTab(id)}
            >
              {label}
            </button>
          ))}
        </nav>

        <main className="mdl-admin-content">
          {tab === 'brand' && (
            <section className="mdl-admin-panel">
              <h1 className="mdl-admin-h1">Brand &amp; Profile</h1>

              <div className="mdl-admin-grid-2">
                <label className="mdl-admin-field">
                  <span>Client Name</span>
                  <input
                    type="text"
                    value={config.brand.name}
                    onChange={(e) => updateBrand('name', e.target.value)}
                  />
                </label>

                <label className="mdl-admin-field">
                  <span>Initials (Navbar Brand)</span>
                  <input
                    type="text"
                    value={config.brand.initials}
                    onChange={(e) => updateBrand('initials', e.target.value)}
                  />
                </label>

                <label className="mdl-admin-field">
                  <span>Copyright Year</span>
                  <input
                    type="text"
                    value={config.brand.copyrightYear}
                    onChange={(e) =>
                      updateBrand('copyrightYear', e.target.value)
                    }
                  />
                </label>

                <label className="mdl-admin-field">
                  <span>Hero Marquee Text</span>
                  <input
                    type="text"
                    value={config.brand.marqueeText}
                    onChange={(e) => updateBrand('marqueeText', e.target.value)}
                  />
                </label>
              </div>

              <label className="mdl-admin-field">
                <span>Professional Title</span>
                <input
                  type="text"
                  value={config.brand.professionalTitle}
                  onChange={(e) =>
                    updateBrand('professionalTitle', e.target.value)
                  }
                />
              </label>

              <label className="mdl-admin-field">
                <span>Introduction</span>
                <textarea
                  rows={2}
                  value={config.brand.introduction}
                  onChange={(e) => updateBrand('introduction', e.target.value)}
                />
              </label>

              <label className="mdl-admin-field">
                <span>About</span>
                <textarea
                  rows={2}
                  value={config.brand.about}
                  onChange={(e) => updateBrand('about', e.target.value)}
                />
              </label>

              <h2 className="mdl-admin-h2">Portrait &amp; Footer Avatar</h2>
              <div className="mdl-admin-grid-2">
                <div className="mdl-admin-card">
                  <div className="mdl-admin-img-preview">
                    <img
                      src={config.profile.portraitUrl}
                      alt={config.profile.portraitAlt}
                    />
                  </div>
                  <label className="mdl-admin-field">
                    <span>Hero Portrait URL / Data URI</span>
                    <input
                      type="text"
                      value={config.profile.portraitUrl}
                      onChange={(e) =>
                        updateProfile('portraitUrl', e.target.value)
                      }
                    />
                  </label>
                  <label className="mdl-admin-upload">
                    <span>Upload New Portrait</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file)
                          readFileAsDataUrl(file, (url) =>
                            updateProfile('portraitUrl', url)
                          );
                      }}
                    />
                  </label>
                </div>

                <div className="mdl-admin-card">
                  <div className="mdl-admin-img-preview">
                    <img
                      src={config.profile.avatarPose1Url}
                      alt={config.profile.avatarAlt}
                    />
                  </div>
                  <label className="mdl-admin-field">
                    <span>Footer Avatar URL / Data URI</span>
                    <input
                      type="text"
                      value={config.profile.avatarPose1Url}
                      onChange={(e) => {
                        updateProfile('avatarPose1Url', e.target.value);
                        updateProfile('avatarPose2Url', e.target.value);
                      }}
                    />
                  </label>
                  <label className="mdl-admin-upload">
                    <span>Upload New Avatar</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file)
                          readFileAsDataUrl(file, (url) => {
                            updateConfig((prev) => ({
                              ...prev,
                              profile: {
                                ...prev.profile,
                                avatarPose1Url: url,
                                avatarPose2Url: url,
                              },
                            }));
                            flashStatus('Avatar updated');
                          });
                      }}
                    />
                  </label>
                </div>
              </div>

              <h2 className="mdl-admin-h2">Skills</h2>
              <div className="mdl-admin-chips">
                {config.skills.map((skill, idx) => (
                  <span key={`${skill}-${idx}`} className="mdl-admin-chip">
                    {skill}
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(idx)}
                      aria-label={`Remove ${skill}`}
                    >
                      ✕
                    </button>
                  </span>
                ))}
              </div>
              <div className="mdl-admin-inline-add">
                <input
                  type="text"
                  placeholder="Add a graphic design skill..."
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddSkill();
                    }
                  }}
                />
                <button
                  type="button"
                  className="mdl-admin-btn-primary"
                  onClick={handleAddSkill}
                >
                  + Add Skill
                </button>
              </div>

              <h2 className="mdl-admin-h2">Admin Credentials</h2>
              <div className="mdl-admin-card">
                <div className="mdl-admin-grid-2">
                  <label className="mdl-admin-field">
                    <span>Admin Email</span>
                    <input
                      type="email"
                      value={config.admin.email}
                      onChange={(e) => {
                        updateConfig((prev) => ({
                          ...prev,
                          admin: { ...prev.admin, email: e.target.value },
                        }));
                        flashStatus('Admin email updated');
                      }}
                    />
                  </label>

                  <label className="mdl-admin-field">
                    <span>Admin Password</span>
                    <input
                      type="text"
                      value={config.admin.password}
                      onChange={(e) => {
                        updateConfig((prev) => ({
                          ...prev,
                          admin: { ...prev.admin, password: e.target.value },
                        }));
                        flashStatus('Admin password updated');
                      }}
                    />
                  </label>
                </div>
              </div>
            </section>
          )}

          {tab === 'categories' && (
            <section className="mdl-admin-panel">
              <div className="mdl-admin-panel-head">
                <h1 className="mdl-admin-h1">Categories CRUD</h1>
                <button
                  type="button"
                  className="mdl-admin-btn-primary"
                  onClick={handleAddCategory}
                >
                  + New Category
                </button>
              </div>

              <div className="mdl-admin-stack">
                {config.categories.map((cat, idx) => (
                  <div key={cat.id} className="mdl-admin-card">
                    <div className="mdl-admin-card-head">
                      <strong>
                        0{idx + 1} · {cat.name} ({cat.works.length} works)
                      </strong>
                      <div className="mdl-admin-actions">
                        <button
                          type="button"
                          className="mdl-admin-btn-ghost"
                          onClick={() => handleMoveCategory(idx, -1)}
                          disabled={idx === 0}
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          className="mdl-admin-btn-ghost"
                          onClick={() => handleMoveCategory(idx, 1)}
                          disabled={idx === config.categories.length - 1}
                        >
                          ↓
                        </button>
                        <button
                          type="button"
                          className="mdl-admin-btn-ghost"
                          onClick={() => {
                            setSelectedCategoryId(cat.id);
                            setTab('works');
                          }}
                        >
                          Edit Works →
                        </button>
                        <button
                          type="button"
                          className="mdl-admin-btn-danger"
                          onClick={() => handleDeleteCategory(cat.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>

                    <div className="mdl-admin-grid-3">
                      <label className="mdl-admin-field">
                        <span>Name</span>
                        <input
                          type="text"
                          value={cat.name}
                          onChange={(e) =>
                            handleUpdateCategory(cat.id, {
                              name: e.target.value,
                            })
                          }
                        />
                      </label>

                      <label className="mdl-admin-field">
                        <span>Subtitle</span>
                        <input
                          type="text"
                          value={cat.subtitle}
                          onChange={(e) =>
                            handleUpdateCategory(cat.id, {
                              subtitle: e.target.value,
                            })
                          }
                        />
                      </label>

                      <label className="mdl-admin-field">
                        <span>Year</span>
                        <input
                          type="text"
                          value={cat.year}
                          onChange={(e) =>
                            handleUpdateCategory(cat.id, {
                              year: e.target.value,
                            })
                          }
                        />
                      </label>
                    </div>

                    <label className="mdl-admin-field">
                      <span>Description</span>
                      <textarea
                        rows={2}
                        value={cat.description}
                        onChange={(e) =>
                          handleUpdateCategory(cat.id, {
                            description: e.target.value,
                          })
                        }
                      />
                    </label>

                    <div className="mdl-admin-grid-3">
                      <label className="mdl-admin-field">
                        <span>Surface Color</span>
                        <input
                          type="color"
                          value={cat.surfaceColor}
                          onChange={(e) =>
                            handleUpdateCategory(cat.id, {
                              surfaceColor: e.target.value,
                            })
                          }
                        />
                      </label>

                      <label className="mdl-admin-field">
                        <span>Accent Color</span>
                        <input
                          type="color"
                          value={cat.accentColor}
                          onChange={(e) =>
                            handleUpdateCategory(cat.id, {
                              accentColor: e.target.value,
                            })
                          }
                        />
                      </label>

                      <label className="mdl-admin-field">
                        <span>Text Color</span>
                        <input
                          type="color"
                          value={cat.textColor}
                          onChange={(e) =>
                            handleUpdateCategory(cat.id, {
                              textColor: e.target.value,
                            })
                          }
                        />
                      </label>
                    </div>

                    <div className="mdl-admin-grid-2">
                      <label className="mdl-admin-field">
                        <span>Cover Image URL (optional)</span>
                        <input
                          type="text"
                          placeholder="https://... or upload below"
                          value={cat.image ?? ''}
                          onChange={(e) =>
                            handleUpdateCategory(cat.id, {
                              image: e.target.value || undefined,
                            })
                          }
                        />
                      </label>
                      <label className="mdl-admin-upload">
                        <span>Upload Cover Image</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file)
                              readFileAsDataUrl(file, (url) =>
                                handleUpdateCategory(cat.id, { image: url })
                              );
                          }}
                        />
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {tab === 'works' && (
            <section className="mdl-admin-panel">
              <div className="mdl-admin-panel-head">
                <h1 className="mdl-admin-h1">Works CRUD</h1>
                {activeCat && (
                  <button
                    type="button"
                    className="mdl-admin-btn-primary"
                    onClick={() => handleAddWork(activeCat.id)}
                  >
                    + Add Work to {activeCat.name}
                  </button>
                )}
              </div>

              <div className="mdl-admin-chips">
                {config.categories.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className={`mdl-admin-tab ${
                      activeCat?.id === c.id ? 'is-active' : ''
                    }`}
                    onClick={() => setSelectedCategoryId(c.id)}
                  >
                    {c.name} ({c.works.length})
                  </button>
                ))}
              </div>

              {activeCat ? (
                <div className="mdl-admin-stack">
                  {activeCat.works.map((work, idx) => (
                    <div key={work.id} className="mdl-admin-card">
                      <div className="mdl-admin-card-head">
                        <strong>
                          0{idx + 1} · {work.title}
                        </strong>
                        <div className="mdl-admin-actions">
                          <button
                            type="button"
                            className="mdl-admin-btn-ghost"
                            onClick={() =>
                              handleMoveWork(activeCat.id, idx, -1)
                            }
                            disabled={idx === 0}
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            className="mdl-admin-btn-ghost"
                            onClick={() => handleMoveWork(activeCat.id, idx, 1)}
                            disabled={idx === activeCat.works.length - 1}
                          >
                            ↓
                          </button>
                          <button
                            type="button"
                            className="mdl-admin-btn-danger"
                            onClick={() =>
                              handleDeleteWork(activeCat.id, work.id)
                            }
                          >
                            Delete
                          </button>
                        </div>
                      </div>

                      <div className="mdl-admin-grid-2">
                        <label className="mdl-admin-field">
                          <span>Title</span>
                          <input
                            type="text"
                            value={work.title}
                            onChange={(e) =>
                              handleUpdateWork(activeCat.id, work.id, {
                                title: e.target.value,
                              })
                            }
                          />
                        </label>

                        <label className="mdl-admin-field">
                          <span>Type / Subcategory (e.g. Creative, Event)</span>
                          <input
                            type="text"
                            placeholder="Creative"
                            value={work.type ?? ''}
                            onChange={(e) =>
                              handleUpdateWork(activeCat.id, work.id, {
                                type: e.target.value,
                              })
                            }
                          />
                        </label>

                        <label className="mdl-admin-field">
                          <span>Client</span>
                          <input
                            type="text"
                            value={work.client}
                            onChange={(e) =>
                              handleUpdateWork(activeCat.id, work.id, {
                                client: e.target.value,
                              })
                            }
                          />
                        </label>

                        <label className="mdl-admin-field">
                          <span>Year</span>
                          <input
                            type="text"
                            value={work.year}
                            onChange={(e) =>
                              handleUpdateWork(activeCat.id, work.id, {
                                year: e.target.value,
                              })
                            }
                          />
                        </label>
                      </div>

                      <label className="mdl-admin-field">
                        <span>Description</span>
                        <textarea
                          rows={2}
                          value={work.description}
                          onChange={(e) =>
                            handleUpdateWork(activeCat.id, work.id, {
                              description: e.target.value,
                            })
                          }
                        />
                      </label>

                      <label className="mdl-admin-field">
                        <span>Tags (comma-separated)</span>
                        <input
                          type="text"
                          value={work.tags.join(', ')}
                          onChange={(e) =>
                            handleUpdateWork(activeCat.id, work.id, {
                              tags: e.target.value
                                .split(',')
                                .map((t) => t.trim())
                                .filter(Boolean),
                            })
                          }
                        />
                      </label>

                      <div className="mdl-admin-grid-2">
                        <label className="mdl-admin-field">
                          <span>Work Image URL (optional)</span>
                          <input
                            type="text"
                            placeholder="https://... or upload below"
                            value={work.image ?? ''}
                            onChange={(e) =>
                              handleUpdateWork(activeCat.id, work.id, {
                                image: e.target.value || undefined,
                              })
                            }
                          />
                        </label>
                        <label className="mdl-admin-upload">
                          <span>Upload Work Image</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file)
                                readFileAsDataUrl(file, (url) =>
                                  handleUpdateWork(activeCat.id, work.id, {
                                    image: url,
                                  })
                                );
                            }}
                          />
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p>No categories found. Create one in Categories CRUD.</p>
              )}
            </section>
          )}

          {tab === 'experience' && (
            <section className="mdl-admin-panel">
              <div className="mdl-admin-panel-head">
                <h1 className="mdl-admin-h1">Experience Timeline CRUD</h1>
                <button
                  type="button"
                  className="mdl-admin-btn-primary"
                  onClick={handleAddExperience}
                >
                  + Add Experience
                </button>
              </div>

              <div className="mdl-admin-grid-2">
                <label className="mdl-admin-field">
                  <span>Section Heading</span>
                  <input
                    type="text"
                    value={config.ui.experienceHeading}
                    onChange={(e) => {
                      updateConfig((prev) => ({
                        ...prev,
                        ui: { ...prev.ui, experienceHeading: e.target.value },
                      }));
                      flashStatus('Heading updated');
                    }}
                  />
                </label>

                <label className="mdl-admin-field">
                  <span>Section Subtitle</span>
                  <input
                    type="text"
                    value={config.ui.experienceSubtitle}
                    onChange={(e) => {
                      updateConfig((prev) => ({
                        ...prev,
                        ui: { ...prev.ui, experienceSubtitle: e.target.value },
                      }));
                      flashStatus('Subtitle updated');
                    }}
                  />
                </label>
              </div>

              <div className="mdl-admin-stack">
                {config.experiences.map((exp, idx) => (
                  <div key={exp.id} className="mdl-admin-card">
                    <div className="mdl-admin-card-head">
                      <strong>
                        0{idx + 1} · {exp.role} @ {exp.company}
                      </strong>
                      <div className="mdl-admin-actions">
                        <button
                          type="button"
                          className="mdl-admin-btn-ghost"
                          onClick={() => handleMoveExperience(idx, -1)}
                          disabled={idx === 0}
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          className="mdl-admin-btn-ghost"
                          onClick={() => handleMoveExperience(idx, 1)}
                          disabled={idx === config.experiences.length - 1}
                        >
                          ↓
                        </button>
                        <button
                          type="button"
                          className="mdl-admin-btn-danger"
                          onClick={() => handleDeleteExperience(exp.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>

                    <div className="mdl-admin-grid-2">
                      <label className="mdl-admin-field">
                        <span>Period (e.g. 2024 — PRESENT)</span>
                        <input
                          type="text"
                          value={exp.period}
                          onChange={(e) =>
                            handleUpdateExperience(exp.id, {
                              period: e.target.value,
                            })
                          }
                        />
                      </label>

                      <label className="mdl-admin-field">
                        <span>Location</span>
                        <input
                          type="text"
                          value={exp.location}
                          onChange={(e) =>
                            handleUpdateExperience(exp.id, {
                              location: e.target.value,
                            })
                          }
                        />
                      </label>

                      <label className="mdl-admin-field">
                        <span>Role / Title</span>
                        <input
                          type="text"
                          value={exp.role}
                          onChange={(e) =>
                            handleUpdateExperience(exp.id, {
                              role: e.target.value,
                            })
                          }
                        />
                      </label>

                      <label className="mdl-admin-field">
                        <span>Company / Studio</span>
                        <input
                          type="text"
                          value={exp.company}
                          onChange={(e) =>
                            handleUpdateExperience(exp.id, {
                              company: e.target.value,
                            })
                          }
                        />
                      </label>
                    </div>

                    <label className="mdl-admin-field">
                      <span>Summary</span>
                      <textarea
                        rows={2}
                        value={exp.summary}
                        onChange={(e) =>
                          handleUpdateExperience(exp.id, {
                            summary: e.target.value,
                          })
                        }
                      />
                    </label>

                    <label className="mdl-admin-field">
                      <span>Highlights / Tags (comma-separated)</span>
                      <input
                        type="text"
                        value={exp.highlights.join(', ')}
                        onChange={(e) =>
                          handleUpdateExperience(exp.id, {
                            highlights: e.target.value
                              .split(',')
                              .map((t) => t.trim())
                              .filter(Boolean),
                          })
                        }
                      />
                    </label>
                  </div>
                ))}
              </div>
            </section>
          )}

          {tab === 'contact' && (
            <section className="mdl-admin-panel">
              <h1 className="mdl-admin-h1">Contact &amp; Social Links</h1>

              <div className="mdl-admin-grid-2">
                <label className="mdl-admin-field">
                  <span>Email Address</span>
                  <input
                    type="email"
                    value={config.contact.email}
                    onChange={(e) => {
                      updateConfig((prev) => ({
                        ...prev,
                        contact: { ...prev.contact, email: e.target.value },
                      }));
                      flashStatus('Email updated');
                    }}
                  />
                </label>

                <label className="mdl-admin-field">
                  <span>Location</span>
                  <input
                    type="text"
                    value={config.contact.location}
                    onChange={(e) => {
                      updateConfig((prev) => ({
                        ...prev,
                        contact: { ...prev.contact, location: e.target.value },
                      }));
                      flashStatus('Location updated');
                    }}
                  />
                </label>
              </div>

              <label className="mdl-admin-field">
                <span>Availability Tagline</span>
                <input
                  type="text"
                  value={config.contact.availability}
                  onChange={(e) => {
                    updateConfig((prev) => ({
                      ...prev,
                      contact: {
                        ...prev.contact,
                        availability: e.target.value,
                      },
                    }));
                    flashStatus('Availability updated');
                  }}
                />
              </label>

              <div className="mdl-admin-panel-head">
                <h2 className="mdl-admin-h2">Social Links</h2>
                <button
                  type="button"
                  className="mdl-admin-btn-primary"
                  onClick={handleAddSocial}
                >
                  + Add Link
                </button>
              </div>

              <div className="mdl-admin-stack">
                {config.contact.socialLinks.map((social, idx) => (
                  <div key={`${social.id}-${idx}`} className="mdl-admin-card">
                    <div className="mdl-admin-grid-3">
                      <label className="mdl-admin-field">
                        <span>Icon</span>
                        <select
                          value={social.id}
                          onChange={(e) =>
                            handleUpdateSocial(idx, {
                              id: e.target.value as SocialLink['id'],
                            })
                          }
                        >
                          <option value="email">Email</option>
                          <option value="linkedin">LinkedIn</option>
                          <option value="x">X (Twitter)</option>
                          <option value="behance">Behance</option>
                          <option value="github">GitHub</option>
                          <option value="contra">Star / Contra</option>
                        </select>
                      </label>

                      <label className="mdl-admin-field">
                        <span>Label</span>
                        <input
                          type="text"
                          value={social.label}
                          onChange={(e) =>
                            handleUpdateSocial(idx, { label: e.target.value })
                          }
                        />
                      </label>

                      <label className="mdl-admin-field">
                        <span>URL / mailto:</span>
                        <input
                          type="text"
                          value={social.href}
                          onChange={(e) =>
                            handleUpdateSocial(idx, { href: e.target.value })
                          }
                        />
                      </label>
                    </div>

                    <div className="mdl-admin-card-head">
                      <label className="mdl-admin-checkbox">
                        <input
                          type="checkbox"
                          checked={Boolean(social.external)}
                          onChange={(e) =>
                            handleUpdateSocial(idx, {
                              external: e.target.checked,
                            })
                          }
                        />
                        <span>Open in new tab</span>
                      </label>
                      <button
                        type="button"
                        className="mdl-admin-btn-danger"
                        onClick={() => handleDeleteSocial(idx)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {tab === 'stickers' && (
            <section className="mdl-admin-panel">
              <div className="mdl-admin-panel-head">
                <h1 className="mdl-admin-h1">Hero &amp; Preloader Stickers</h1>
                <button
                  type="button"
                  className="mdl-admin-btn-primary"
                  onClick={handleAddSticker}
                >
                  + Add Sticker
                </button>
              </div>

              <div className="mdl-admin-grid-2">
                {config.stickers.map((sticker, idx) => (
                  <div key={`${sticker.id}-${idx}`} className="mdl-admin-card">
                    <div className="mdl-admin-img-preview mdl-admin-sticker-prev">
                      <img src={sticker.src} alt={sticker.alt} />
                    </div>
                    <label className="mdl-admin-field">
                      <span>Alt Text</span>
                      <input
                        type="text"
                        value={sticker.alt}
                        onChange={(e) =>
                          handleUpdateSticker(idx, { alt: e.target.value })
                        }
                      />
                    </label>
                    <label className="mdl-admin-field">
                      <span>Image URL / Data URI</span>
                      <input
                        type="text"
                        value={sticker.src}
                        onChange={(e) =>
                          handleUpdateSticker(idx, { src: e.target.value })
                        }
                      />
                    </label>
                    <div className="mdl-admin-card-head">
                      <label className="mdl-admin-upload">
                        <span>Upload Sticker</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file)
                              readFileAsDataUrl(file, (url) =>
                                handleUpdateSticker(idx, { src: url })
                              );
                          }}
                        />
                      </label>
                      <button
                        type="button"
                        className="mdl-admin-btn-danger"
                        onClick={() => handleDeleteSticker(idx)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {tab === 'ui' && (
            <section className="mdl-admin-panel">
              <h1 className="mdl-admin-h1">UI Labels &amp; Backup</h1>

              <div className="mdl-admin-grid-2">
                <label className="mdl-admin-field">
                  <span>Nav Home</span>
                  <input
                    type="text"
                    value={config.ui.navHome}
                    onChange={(e) => {
                      updateConfig((prev) => ({
                        ...prev,
                        ui: { ...prev.ui, navHome: e.target.value },
                      }));
                      flashStatus('UI updated');
                    }}
                  />
                </label>

                <label className="mdl-admin-field">
                  <span>Nav Portfolio</span>
                  <input
                    type="text"
                    value={config.ui.navPortfolio}
                    onChange={(e) => {
                      updateConfig((prev) => ({
                        ...prev,
                        ui: { ...prev.ui, navPortfolio: e.target.value },
                      }));
                      flashStatus('UI updated');
                    }}
                  />
                </label>

                <label className="mdl-admin-field">
                  <span>Nav CTA Button</span>
                  <input
                    type="text"
                    value={config.ui.navCta}
                    onChange={(e) => {
                      updateConfig((prev) => ({
                        ...prev,
                        ui: { ...prev.ui, navCta: e.target.value },
                      }));
                      flashStatus('UI updated');
                    }}
                  />
                </label>

                <label className="mdl-admin-field">
                  <span>Footer Heading</span>
                  <input
                    type="text"
                    value={config.ui.footerHeading}
                    onChange={(e) => {
                      updateConfig((prev) => ({
                        ...prev,
                        ui: { ...prev.ui, footerHeading: e.target.value },
                      }));
                      flashStatus('UI updated');
                    }}
                  />
                </label>
              </div>

              <h2 className="mdl-admin-h2">Backup, Import &amp; Reset</h2>
              <div className="mdl-admin-actions">
                <button
                  type="button"
                  className="mdl-admin-btn-primary"
                  onClick={handleExport}
                >
                  Export JSON Backup
                </button>
                <label className="mdl-admin-upload">
                  <span>Import JSON Backup</span>
                  <input
                    type="file"
                    accept="application/json"
                    onChange={handleImport}
                  />
                </label>
                <button
                  type="button"
                  className="mdl-admin-btn-danger"
                  onClick={() => {
                    resetConfig();
                    flashStatus('Reset to defaults');
                  }}
                >
                  Reset All to Defaults
                </button>
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
