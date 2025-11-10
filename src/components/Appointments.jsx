// appointment dashboard: form + list + basic validations (react/swal)
import React, { useEffect, useMemo, useState } from "react";
import api from "../services/api";
import Swal from "sweetalert2";
import Sidebar from "./Sidebar";

export default function Appointments() {
  const [collapsed, setCollapsed] = useState(false);
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);

  // create-only form
  const [form, setForm] = useState({
    patient_id: "",
    provider_id: "",
    date: "",
    start_time: "",
    reason: "",
  });

  // --- utils ---
  const normalizeList = (payload) =>
    Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.data)
      ? payload.data
      : Array.isArray(payload?.items)
      ? payload.items
      : Array.isArray(payload?.rows)
      ? payload.rows
      : payload && typeof payload === "object"
      ? [payload]
      : [];

  const pad2 = (n) => String(n).padStart(2, "0");
  const addMinutes = (hhmm, mins) => {
    const [h, m] = hhmm.split(":").map(Number);
    const total = h * 60 + m + mins;
    return `${pad2(Math.floor(total / 60))}:${pad2(total % 60)}`;
  };

  // basic scheduling window: L–V 06–19, S 06–14, D cerrado
  const validateBusinessWindow = (dateStr, startHHmm) => {
    if (!dateStr || !startHHmm) return { ok: false, msg: "Fecha y hora requeridas" };
    const [y, mo, d] = dateStr.split("-").map(Number);
    const jsDate = new Date(y, mo - 1, d);
    const dow = jsDate.getDay();
    if (dow === 0) return { ok: false, msg: "Domingo no hábil" };

    const endHHmm = addMinutes(startHHmm, 30);
    const toMin = (hhmm) => {
      const [h, m] = hhmm.split(":").map(Number);
      return h * 60 + m;
    };
    const startMin = toMin(startHHmm);
    const endMin = toMin(endHHmm);
    const closeMin = dow === 6 ? 14 * 60 : 19 * 60;
    if (startMin < 6 * 60) return { ok: false, msg: "Antes de 06:00 no se agenda" };
    if (endMin > closeMin)
      return { ok: false, msg: `La cita debe terminar antes de ${dow === 6 ? "14:00" : "19:00"}` };
    return { ok: true, endHHmm };
  };

  // --- data ---
  const fetchAll = async () => {
    try {
      setLoading(true);
      const [aRes, pRes, prRes] = await Promise.all([
        api.get("/appointments"),
        api.get("/patients"),
        api.get("/providers"),
      ]);
      setAppointments(normalizeList(aRes.data));
      setPatients(normalizeList(pRes.data));
      setProviders(normalizeList(prRes.data));
    } catch (e) {
      Swal.fire("Error", "No se pudieron cargar citas/pacientes/proveedores", "error");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { fetchAll(); }, []);

  // quick maps to render readable names
  const patientMap = useMemo(() => {
    const map = {};
    patients.forEach((p) => {
      const full = [p.first_name, p.last_name].filter(Boolean).join(" ");
      const label = full || p.display_name || p.name || "Paciente";
      map[p.id] = `${label} - ${p.id}`;
    });
    return map;
  }, [patients]);

  const providerMap = useMemo(() => {
    const map = {};
    providers.forEach((p) => {
      const full = p.display_name || [p.first_name, p.last_name].filter(Boolean).join(" ") || "Proveedor";
      map[p.id] = `${full} - ${p.id}`;
    });
    return map;
  }, [providers]);

  // --- submit handler ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    const { patient_id, provider_id, date, start_time, reason } = form;
    const check = validateBusinessWindow(date, start_time);
    if (!check.ok) return Swal.fire("No se puede agendar", check.msg, "info");

    try {
      await api.post("/appointments", {
        patient_id: Number(patient_id),
        provider_id: Number(provider_id),
        date,
        start_time,
        end_time: check.endHHmm,
        status: "scheduled",
        reason: reason || "Chequeo general",
      });
      Swal.fire({ icon: "success", title: "Cita creada", timer: 1200, showConfirmButton: false });
      setForm({ patient_id: "", provider_id: "", date: "", start_time: "", reason: "" });
      const res = await api.get("/appointments");
      setAppointments(normalizeList(res.data));
    } catch (err) {
      Swal.fire("Error", "No se pudo crear la cita", "error");
    }
  };

  // --- render ---
  return (
    <div className="d-flex">
      <Sidebar
        current="appointments"
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((v) => !v)}
      />
      <main className="flex-grow-1">
        <div className="container py-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h2>Citas Médicas</h2>
          </div>

          {/* create form */}
          <form onSubmit={handleSubmit} className="card p-3 bg-dark text-light shadow mb-4">
            <div className="row g-3">
              <div className="col-lg-3 col-md-6">
                <label className="form-label">Paciente</label>
                <select
                  className="form-select"
                  value={form.patient_id}
                  onChange={(e) => setForm({ ...form, patient_id: e.target.value })}
                  required
                >
                  <option value="">Seleccione paciente…</option>
                  {patients.map((p) => {
                    const full = [p.first_name, p.last_name].filter(Boolean).join(" ");
                    const label = (full || p.display_name || p.name || "Paciente") + ` - ${p.id}`;
                    return <option key={p.id} value={p.id}>{label}</option>;
                  })}
                </select>
              </div>

              <div className="col-lg-3 col-md-6">
                <label className="form-label">Proveedor</label>
                <select
                  className="form-select"
                  value={form.provider_id}
                  onChange={(e) => setForm({ ...form, provider_id: e.target.value })}
                  required
                >
                  <option value="">Seleccione proveedor…</option>
                  {providers.map((p) => {
                    const full = p.display_name || [p.first_name, p.last_name].filter(Boolean).join(" ") || "Proveedor";
                    const label = `${full} - ${p.id}`;
                    return <option key={p.id} value={p.id}>{label}</option>;
                  })}
                </select>
              </div>

              <div className="col-lg-2 col-md-4">
                <label className="form-label">Fecha</label>
                <input
                  type="date"
                  className="form-control"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  required
                />
              </div>

              <div className="col-lg-2 col-md-4">
                <label className="form-label">Hora inicio</label>
                <input
                  type="time"
                  className="form-control"
                  value={form.start_time}
                  onChange={(e) => setForm({ ...form, start_time: e.target.value })}
                  step="900"
                  required
                />
              </div>

              <div className="col-lg-4">
                <label className="form-label">Motivo</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Chequeo general, control, etc."
                  value={form.reason}
                  onChange={(e) => setForm({ ...form, reason: e.target.value })}
                />
              </div>
            </div>

            <div className="d-flex justify-content-end mt-3">
              <button type="submit" className="btn btn-primary">Crear cita</button>
            </div>
          </form>

          {/* table */}
          <div className="table-responsive">
            {loading ? (
              <div className="text-center text-muted py-4">Cargando citas…</div>
            ) : appointments.length === 0 ? (
              <div className="text-center text-muted py-4">No hay citas registradas.</div>
            ) : (
              <table className="table table-dark table-striped text-center align-middle">
                <thead>
                  <tr>
                    <th>Fecha</th>
                    <th>Horario</th>
                    <th>Paciente</th>
                    <th>Proveedor</th>
                    <th>Estado</th>
                    <th>Motivo</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map((a) => {
                    const pid = a.patient_id ?? a.patientId;
                    const prid = a.provider_id ?? a.providerId;
                    return (
                      <tr key={a.id}>
                        <td>{a.date || "—"}</td>
                        <td>{a.start_time || "—"} – {a.end_time || "—"}</td>
                        <td>{patientMap[pid] || (pid ? `ID ${pid}` : "—")}</td>
                        <td>{providerMap[prid] || (prid ? `ID ${prid}` : "—")}</td>
                        <td>{a.status || "scheduled"}</td>
                        <td>{a.reason || "—"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
