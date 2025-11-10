// navbar: top bar w/ theme toggle, shortcuts, and profile menu. keep interactions dumb & stateless here.
// tip: if you’ll reuse dark state across app, lift to context; navbar can just consume.
// perf: no heavy effects; localStorage read once; effect only writes/toggles body class.

import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function Navbar() {
  const navigate = useNavigate();
  // state: read once from storage; truthy if 'dark'
  const [dark, setDark] = useState(localStorage.getItem('theme') === 'dark');

  useEffect(() => {
    // side-effect: toggle body theme class + persist
    if (dark) document.body.classList.add('theme-dark');
    else document.body.classList.remove('theme-dark');
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);

  const logout = () => {
    // session: nuke token + hard nav
    localStorage.removeItem('token');
    navigate('/login');
  };

  // ui: contrast classes per theme (bs helpers)
  const navClass = `navbar navbar-expand-lg border-bottom ${dark ? 'navbar-dark' : 'navbar-light bg-white'}`;

  return (
    <nav className={navClass}>
      <div className="container-fluid">
        {/* brand: uses brand color token */}
        <Link className="navbar-brand fw-bold text-primary" to="/dashboard">
          MED
        </Link>

        {/* toggler: custom icon; keep data-bs for collapse behavior */}
        <button
          className="navbar-toggler d-lg-none ms-auto"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#topnav"
          aria-controls="topnav"
          aria-expanded="false"
          aria-label="Toggle navigation"
          // tiny visual tweak on dark
          style={dark ? { background: 'rgba(255,255,255,.06)', borderColor: 'rgba(255,255,255,.35)' } : {}}
        >
          <i className={`bi bi-list ${dark ? 'text-light' : 'text-dark'}`} style={{ fontSize: 22, lineHeight: 1 }} />
        </button>

        {/* collapse: left nav + right actions */}
        <div className="collapse navbar-collapse" id="topnav">
          {/* left: primary routes */}
          <ul className="navbar-nav ms-2 me-auto mb-2 mb-lg-0">
            <li className="nav-item">
              <Link className="nav-link" to="/dashboard">Patients</Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/appointments">Appointments</Link>
            </li>
          </ul>

          {/* right: quick actions */}
          <div className="d-flex align-items-center gap-2">
            {/* search: route placeholder */}
            <Link
              to="/search"
              className="btn btn-outline-secondary p-2 d-flex align-items-center justify-content-center rounded-3"
              style={{ width: 36, height: 36 }}
              aria-label="Search"
              title="Search"
            >
              <i className="bi bi-search"></i>
            </Link>

            {/* notifications: static badge demo */}
            <Link
              to="/notifications"
              className="btn btn-outline-secondary p-2 d-flex align-items-center justify-content-center rounded-3 position-relative"
              style={{ width: 36, height: 36 }}
              aria-label="Notifications"
              title="Notifications"
            >
              <i className="bi bi-bell"></i>
              <span
                className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger"
                style={{ fontSize: '0.6rem' }}
              >
                3
              </span>
            </Link>

            {/* settings: route placeholder */}
            <Link
              to="/settings"
              className="btn btn-outline-secondary p-2 d-flex align-items-center justify-content-center rounded-3"
              style={{ width: 36, height: 36 }}
              aria-label="Settings"
              title="Settings"
            >
              <i className="bi bi-gear"></i>
            </Link>

            {/* theme toggle: body class only, no CSS var rewrite here */}
            <button
              type="button"
              className="btn btn-outline-secondary p-2 d-flex align-items-center justify-content-center rounded-3"
              style={{ width: 36, height: 36 }}
              onClick={() => setDark(v => !v)}
              aria-label={dark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              title={dark ? 'Light mode' : 'Dark mode'}
            >
              <i className={dark ? 'bi bi-sun' : 'bi bi-moon'}></i>
            </button>

            {/* profile: dropdown w/ logout */}
            <div className="dropdown">
              <button
                className="btn btn-outline-secondary p-1 d-flex align-items-center justify-content-center rounded-3"
                style={{ width: 36, height: 36 }}
                data-bs-toggle="dropdown"
                aria-expanded="false"
                aria-label="Perfil"
                title="Perfil"
              >
                <i className="bi bi-person-circle"></i>
              </button>
              <ul className="dropdown-menu dropdown-menu-end">
                <li><Link className="dropdown-item" to="/profile">My profile</Link></li>
                <li><hr className="dropdown-divider" /></li>
                <li>
                  <button className="dropdown-item text-danger" onClick={logout}>
                    <i className="bi bi-box-arrow-right me-2"></i> Logout
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
