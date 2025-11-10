// ProvidersList: table + search; reuses Sidebar counters from patients.
// keep it lean: short comments, no noise.

import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import Sidebar from "./Sidebar";

export default function ProvidersList() {
  // state
  const [providers, setProviders] = useState([]);
  const [patients, setPatients] = useState([]); // for sidebar counters
  const [search, setSearch] = useState("");
  const [filterKey, setFilterKey] = useState("all"); // sidebar selection (not applied to providers list)

  // sidebar collapsed state (sync with Dashboard)
  const [collapsed, setCollapsed] = useState(
    localStorage.getItem("sidebarCollapsed") === "1"
  );
  const onToggleCollapse = () => {
    const v = !collapsed;
    setCollapsed(v);
    localStorage.setItem("sidebarCollapsed", v ? "1" : "0");
  };

  // fetch lists
  useEffect(() => {
    api.get("/providers")
      .then((res) => setProviders(res.data || []))
      .catch((err) => console.error("Error fetching providers", err));

    api.get("/patients")
      .then((res) => setPatients(res.data || []))
      .catch(() => setPatients([]));
  }, []);

  // sidebar counters (same model as Dashboard)
  const activeCounts = useMemo(() => ({
    all: patients.length,
    active: patients.filter((p) => p.is_active && !p.is_exitus).length,
    inactive: patients.filter((p) => !p.is_active && !p.is_exitus).length,
    exitus: patients.filter((p) => p.is_exitus).length,
  }), [patients]);

  const statusCounts = useMemo(() => ({
    open: patients.filter((p) => p.record_status === "open").length,
    in_progress: patients.filter((p) => p.record_status === "in_progress").length,
    closed: patients.filter((p) => p.record_status === "closed").length,
    archived: patients.filter((p) => p.record_status === "archived").length,
  }), [patients]);

  // quick client-side search
  const filtered = providers.filter((p) => {
    const term = search.trim().toLowerCase();
    if (!term) return true;
    return (
      (p.display_name || "").toLowerCase().includes(term) ||
      (p.first_name || "").toLowerCase().includes(term) ||
      (p.last_name || "").toLowerCase().includes(term) ||
      (p.specialty || "").toLowerCase().includes(term) ||
      (p.email || "").toLowerCase().includes(term)
    );
  });

  return (
    <div className={`layout ${collapsed ? "layout--collapsed" : ""}`}>
      {/* left nav (counts only; providers page doesn't use filterKey to filter providers) */}
      <Sidebar
        activeCounts={activeCounts}
        statusCounts={statusCounts}
        current={filterKey}
        onChange={setFilterKey}
        collapsed={collapsed}
        onToggleCollapse={onToggleCollapse}
      />

      <main className="content">
        {/* header + search + CTA */}
        <div className="card header-card p-4 mb-3">
          <div className="header-grid">
            <div className="left">
              <h3 className="header-title text-primary m-0">Providers</h3>
            </div>

            <div className="center">
              <div className="search-wrap">
                <svg className="search-icon" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M15.5 14h-.79l-.28-.27a6.5 6.5 0 1 0-.71.71l.27.28v.79L20 20.49 21.49 19 15.5 14zM10 15a5 5 0 1 1 0-10 5 5 0 0 1 0 10z" />
                </svg>
                <input
                  className="search-input"
                  placeholder="Search provider by name, specialty or email"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="right">
              <Link to="/providers/new" className="btn btn-primary">
                + Add Provider
              </Link>
            </div>
          </div>
        </div>

        {/* list */}
        <div className="card p-0 shadow-sm">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  {/* <th>Photo</th> // optional avatar column */}
                  <th>Name</th>
                  <th>Specialty</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th style={{ width: 140 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center p-4 text-muted">
                      No providers
                    </td>
                  </tr>
                ) : (
                  filtered.map((p) => (
                    <tr key={p.id}>
                      {/* avatar cell kept off for now
                      <td>
                        <img
                          src={p.photo_url || "/default-avatar.png"}
                          alt={p.display_name || `${p.first_name} ${p.last_name}`}
                          style={{ width: 40, height: 40, borderRadius: "50%", objectFit: "cover" }}
                        />
                      </td> */}
                      <td>{p.display_name || `${p.first_name} ${p.last_name}`}</td>
                      <td>{p.specialty || "—"}</td>
                      <td>{p.email || "—"}</td>
                      <td>{p.phone || "—"}</td>
                      <td>
                        <Link to={`/providers/${p.id}`} className="btn btn-sm btn-soft me-2">View</Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
