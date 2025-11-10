// dashboard: patients table + filters + search + portal/status badges
import React, { useEffect, useMemo, useState } from "react";
import api from "../services/api";
import { Link } from "react-router-dom";
import { showError } from "../utils/alerts";
import Sidebar from "./Sidebar";
import RecordStatusBadge from "./RecordStatusBadge";
import PatientStateBadges from "./PatientStateBadges";
import { calcAge, prettyDate } from "../utils/date";

export default function Dashboard() {
  // data/state
  const [patients, setPatients] = useState([]);
  const [error, setError] = useState(null);
  const [q, setQ] = useState("");
  const [filterKey, setFilterKey] = useState("all");

  // sidebar collapse (persisted)
  const [collapsed, setCollapsed] = useState(
    localStorage.getItem("sidebarCollapsed") === "1"
  );
  const onToggleCollapse = () => {
    const v = !collapsed;
    setCollapsed(v);
    localStorage.setItem("sidebarCollapsed", v ? "1" : "0");
  };

  // tiny portal badge
  function PortalBadge({ enabled }) {
    if (!enabled) return <span className="badge badge-portal-off">—</span>;
    return (
      <span className="badge badge-portal">
        <i className="bi bi-shield-check me-1" aria-hidden="true"></i>
        Portal
      </span>
    );
  }

  // bootstrap
  useEffect(() => {
    api
      .get("/patients")
      .then((res) => setPatients(res.data))
      .catch((err) => {
        const msg = err.response?.data?.message || "Error loading patients";
        setError(msg);
        showError("Error", msg);
      });
  }, []);

  // counters for sidebar
  const activeCounts = useMemo(
    () => ({
      all: patients.length,
      active: patients.filter((p) => p.is_active && !p.is_exitus).length,
      inactive: patients.filter((p) => !p.is_active && !p.is_exitus).length,
      exitus: patients.filter((p) => p.is_exitus).length,
    }),
    [patients]
  );

  const statusCounts = useMemo(
    () => ({
      open: patients.filter((p) => p.record_status === "open").length,
      in_progress: patients.filter((p) => p.record_status === "in_progress").length,
      closed: patients.filter((p) => p.record_status === "closed").length,
      archived: patients.filter((p) => p.record_status === "archived").length,
    }),
    [patients]
  );

  // filter + search (supports 'portal:true/false')
  const filtered = useMemo(() => {
    let list = patients;

    // section filter
    switch (filterKey) {
      case "active":
        list = list.filter((p) => p.is_active && !p.is_exitus);
        break;
      case "inactive":
        list = list.filter((p) => !p.is_active && !p.is_exitus);
        break;
      case "exitus":
        list = list.filter((p) => p.is_exitus);
        break;
      case "open":
      case "in_progress":
      case "closed":
      case "archived":
        list = list.filter((p) => p.record_status === filterKey);
        break;
      default:
        break;
    }

    // search
    const term = q.trim().toLowerCase();
    if (!term) return list;

    // portal:true/false
    const portalMatch = term.match(/^portal\s*:\s*(true|false)$/);
    if (portalMatch) {
      const want = portalMatch[1] === "true";
      return list.filter((p) => !!p.access_portal === want);
      }

    // name/email/address/phone
    return list.filter((p) => {
      const fullName = `${p.first_name} ${p.last_name}`.toLowerCase();
      const email = (p.email || "").toLowerCase();
      const address = (p.address || "").toLowerCase();
      const phone = (p.phone || "").toLowerCase();
      return (
        fullName.includes(term) ||
        email.includes(term) ||
        address.includes(term) ||
        phone.includes(term)
      );
    });
  }, [patients, filterKey, q]);

  // ui
  return (
    <div className={`layout ${collapsed ? "layout--collapsed" : ""}`}>
      <Sidebar
        activeCounts={activeCounts}
        statusCounts={statusCounts}
        current={filterKey}
        onChange={setFilterKey}
        collapsed={collapsed}
        onToggleCollapse={onToggleCollapse}
      />

      <main className="content">
        {/* header: title + search + cta */}
        <div className="card header-card p-4 mb-3">
          <div className="header-grid">
            <div className="left">
              <h3 className="header-title text-primary m-0">Patients Dashboard</h3>
            </div>

            <div className="center">
              <div className="search-wrap">
                <svg className="search-icon" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M15.5 14h-.79l-.28-.27a6.5 6.5 0 1 0-.71.71l.27.28v.79L20 20.49 21.49 19 15.5 14zM10 15a5 5 0 1 1 0-10 5 5 0 0 1 0 10z" />
                </svg>
                <input
                  className="search-input"
                  placeholder='Search (name, email, address, phone or "portal:true/false")'
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                />
              </div>
            </div>

            <div className="right">
              <Link to="/register" className="btn btn-primary">
                New Patient
              </Link>
            </div>
          </div>
        </div>

        {/* errors */}
        {error && <div className="alert alert-danger">{error}</div>}

        {/* table */}
        <div className="card p-0 shadow-sm">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  {/* phone: hidden < lg */}
                  <th className="d-none d-lg-table-cell">Phone</th>
                  {/* address: hidden < xl */}
                  <th className="d-none d-xl-table-cell">Address</th>
                  <th>Portal</th>
                  <th>Record Status</th>
                  <th>State</th>
                  <th>DOB (Age)</th>
                  <th style={{ width: 100 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan="10" className="text-center p-4 text-muted">
                      No results
                    </td>
                  </tr>
                ) : (
                  filtered.map((p) => (
                    <tr key={p.id}>
                      <td>{p.id}</td>
                      <td>{p.first_name} {p.last_name}</td>
                      <td>{p.email || "—"}</td>

                      {/* phone */}
                      <td className="d-none d-lg-table-cell">{p.phone || "—"}</td>

                      {/* address */}
                      <td className="d-none d-xl-table-cell">{p.address || "—"}</td>

                      {/* portal */}
                      <td>
                        <PortalBadge enabled={p.access_portal} />
                      </td>

                      <td>
                        <RecordStatusBadge status={p.record_status} />
                      </td>
                      <td>
                        <PatientStateBadges
                          isActive={p.is_active}
                          isExitus={p.is_exitus}
                        />
                      </td>
                      <td>
                        {prettyDate(p.date_of_birth)}{" "}
                        {p.date_of_birth && (
                          <small className="text-muted">
                            ({calcAge(p.date_of_birth)}y)
                          </small>
                        )}
                      </td>
                      <td>
                        <Link className="btn btn-sm btn-soft" to={`/patients/${p.id}`}>
                          View
                        </Link>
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
