export function CategoryPageSkeleton() {
  return (
    <div className="mdl-cat-page" aria-busy="true" aria-label="Loading works">
      <div className="mdl-cat-topbar">
        <div className="mdl-skel mdl-skel-pill" style={{ width: 96, height: 18 }} />
        <div className="mdl-skel mdl-skel-pill" style={{ width: 120, height: 36 }} />
      </div>
      <div className="mdl-cat-main">
        <div className="mdl-cat-hero">
          <div className="mdl-skel mdl-skel-pill" style={{ width: 220, height: 14 }} />
          <div className="mdl-skel mdl-skel-block" style={{ width: '48%', height: 96 }} />
          <div className="mdl-skel mdl-skel-block" style={{ width: '68%', height: 22 }} />
        </div>
        <div className="mdl-gallery-grid">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="mdl-work-card">
              <div
                className="mdl-skel"
                style={{ width: '100%', aspectRatio: '4 / 3' }}
              />
              <div className="mdl-work-card-body">
                <div className="mdl-skel mdl-skel-block" style={{ width: '60%', height: 22 }} />
                <div className="mdl-skel mdl-skel-block" style={{ width: '90%', height: 16 }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AdminPageSkeleton() {
  return (
    <div className="mdl-admin-page" aria-busy="true" aria-label="Loading admin">
      <div className="mdl-cat-topbar">
        <div className="mdl-skel mdl-skel-pill" style={{ width: 160, height: 24 }} />
        <div className="mdl-skel mdl-skel-pill" style={{ width: 130, height: 36 }} />
      </div>
      <div className="mdl-admin-shell">
        <div className="mdl-admin-tabs">
          {[0, 1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="mdl-skel mdl-skel-pill"
              style={{ width: 120, height: 38 }}
            />
          ))}
        </div>
        <div className="mdl-skel mdl-skel-block" style={{ width: '100%', height: 320 }} />
      </div>
    </div>
  );
}
