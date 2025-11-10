// Sidebar.jsx — compact, routed left-nav with collapsible width

import React from "react";
import { useNavigate } from "react-router-dom";

export default function Sidebar({
  activeCounts = { all: 0, active: 0, inactive: 0, exitus: 0 }, // sane defaults for badges
  statusCounts = { open: 0, in_progress: 0, closed: 0, archived: 0 },      // ditto
  current,                   // string key of current filter/section
  onChange,                  // (key) => void
  collapsed = false,         // toggle visual density
  onToggleCollapse,          // () => void
}) {
  const navigate = useNavigate();

  // width token — keep layout stable on collapse/expand
  const W = collapsed ? 72 : 240;

  // local item renderer; keep lean to avoid re-renders (pure props)
  const Item = ({ id, label, count, icon, onClick }) => (
    <button
      type="button"
      className={
        "list-group-item list-group-item-action d-flex align-items-center gap-2 border-0 " +
        (current === id ? "active" : "")
      }
      onClick={onClick || (() => onChange && onChange(id))} // fallback to filter change
      title={label}
      aria-label={label}
      style={{ padding: "0.625rem 0.75rem" }}
    >
      {/* bootstrap-icons expected, ensure global CSS is loaded */}
      <i className={`bi bi-${icon} fs-5`} />
      {/* collapse trims label + badge to icon-only */}
      {!collapsed && <span className="flex-grow-1 text-truncate">{label}</span>}
      {!collapsed && count !== undefined && (
        <span className="badge text-bg-secondary rounded-pill">{count}</span>
      )}
    </button>
  );

  // section header (hidden when collapsed to reduce noise)
  const SectionTitle = ({ children }) =>
    collapsed ? null : (
      <div className="px-3 pt-3 pb-1 text-uppercase text-muted fw-semibold small">
        {children}
      </div>
    );

  return (
    <aside
      className="sidebar d-flex flex-column bg-body border-end"
      style={{ width: W, minWidth: W, transition: "width .2s ease" }} // smooth collapse animation
      // role="navigation" aria-label="Primary" // ← uncomment if you want explicit landmarks
    >
      {/* ===== Top bar (logo + collapse toggle) ===== */}
      <div className="d-flex align-items-center justify-content-between px-3 py-2 border-bottom">
        {collapsed ? (
          // minimal logo glyph; aria-hidden since purely decorative
          <span className="sb-logo" aria-hidden>
            <svg
              width="20"
              height="20"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                fill="currentColor"
                d="M4 1a.5.5 0 0 1 .5.5V5a2.5 2.5 0 1 0 5 0V1.5a.5.5 0 0 1 1 0V5a3.5 3.5 0 1 1-7 0V1.5A.5.5 0 0 1 4 1zm9 8a2 2 0 0 0-2 2v1.086a2 2 0 1 0 1 0V11a1 1 0 1 1 2 0v.5a3.5 3.5 0 0 1-7 0V9.293A6.979 6.979 0 0 1 8 10c.346 0 .683-.026 1.01-.076V11.5a2.5 2.5 0 0 0 5 0V11a2 2 0 0 0-2-2z"
              />
            </svg>
          </span>
        ) : (
          <span className="sb-title m-0">Menu</span> // simple title when expanded
        )}

        {/* collapse/expand control (kept neutral for both themes) */}
        <button
          type="button"
          className="btn btn-light btn-sm rounded-circle d-flex align-items-center justify-content-center"
          style={{ width: 32, height: 32 }}
          onClick={onToggleCollapse}
          title={collapsed ? "Expandir" : "Colapsar"}
          aria-label={collapsed ? "Expandir" : "Colapsar"}
        >
          <i className={`bi ${collapsed ? "bi-chevron-right" : "bi-chevron-left"}`} />
        </button>
      </div>

      {/* ===== Patients block ===== */}
      <SectionTitle>Pacientes</SectionTitle>
      <div className="list-group list-group-flush">
        <Item id="all" label="All" count={activeCounts.all} icon="people" />
        <Item id="active" label="Active" count={activeCounts.active} icon="check-circle" />
        <Item id="inactive" label="Inactive" count={activeCounts.inactive} icon="pause-circle" />
        <Item id="exitus" label="Exitus" count={activeCounts.exitus} icon="person-x" />
      </div>

      {/* ===== Record status block ===== */}
      <SectionTitle>Record Status</SectionTitle>
      <div className="list-group list-group-flush">
        <Item id="open" label="Open" count={statusCounts.open} icon="folder2-open" />
        <Item id="in_progress" label="In Progress" count={statusCounts.in_progress} icon="hourglass-split" />
        <Item id="closed" label="Closed" count={statusCounts.closed} icon="check2-circle" />
        <Item id="archived" label="Archived" count={statusCounts.archived} icon="archive" />
      </div>

      {/* ===== Shortcuts ===== */}
      <SectionTitle>More</SectionTitle>
      <div className="list-group list-group-flush mb-2">
        {/* use explicit onClick navigation for cross-section routes */}
        <Item id="providers" label="Providers" icon="person-vcard" onClick={() => navigate("/providers")} />
        <Item id="appointments" label="Appointments" icon="calendar3" onClick={() => navigate("/appointments")} />
      </div>

      {/* ===== Footer (CTA + version) ===== */}
      <div className="mt-auto p-2">
        <div className="d-grid">
          <button
            type="button"
            className="btn btn-outline-secondary d-flex align-items-center justify-content-center gap-2"
            title={collapsed ? "Nuevo" : "Crear nuevo"}
            // TODO: wire to a quick-create flow or modal
          >
            <i className="bi bi-plus-lg" />
            {!collapsed && <span>New</span>}
          </button>
        </div>

        {/* tiny version tag; respects dark theme via CSS */}
        <div className="sb-version" aria-label="Versión de la aplicación" title="Beta v1.0">
          {collapsed ? "β" : "Beta v1.0"}
        </div>
      </div>
    </aside>
  );
}
