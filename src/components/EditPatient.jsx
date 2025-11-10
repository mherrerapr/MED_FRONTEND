// edit patient: fetch-by-id, validate, save, tiny portal switch w/ inline styles
import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import Swal from 'sweetalert2';
import 'sweetalert2/dist/sweetalert2.min.css';

export default function EditPatient() {
  // route bits
  const { id } = useParams();
  const navigate = useNavigate();

  // form model
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    address: '',
    date_of_birth: '',       // YYYY-MM-DD
    record_status: 'open',   // open | in_progress | closed | archived
    is_active: true,
    is_exitus: false,
    access_portal: false,
  });

  // ui state
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState({});

  // utils: Date → input[type=date]
  const toInputDate = (value) => {
    if (!value) return '';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return '';
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  // bootstrap data
  useEffect(() => {
    api
      .get(`/patients/${id}`)
      .then((res) => {
        const p = res.data;
        setForm({
          first_name: p.first_name || '',
          last_name: p.last_name || '',
          email: p.email || '',
          phone: p.phone || '',
          address: p.address || '',
          date_of_birth: toInputDate(p.date_of_birth),
          record_status: p.record_status || 'open',
          is_active: typeof p.is_active === 'boolean' ? p.is_active : true,
          is_exitus: typeof p.is_exitus === 'boolean' ? p.is_exitus : false,
          access_portal: !!p.access_portal,
        });
        setLoading(false);
      })
      .catch(() => {
        Swal.fire({ icon: 'error', title: 'Error', text: 'Could not load patient data.' });
        setLoading(false);
      });
  }, [id]);

  // client-side rules (quick & loud)
  const validate = (draft) => {
    const e = {};
    if (!draft.first_name?.trim()) e.first_name = 'First name is required';
    if (!draft.last_name?.trim()) e.last_name = 'Last name is required';

    if (!draft.email?.trim()) e.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email)) e.email = 'Invalid email';

    if (!draft.address?.trim()) e.address = 'Address is required';
    if (draft.phone && draft.phone.length < 6) e.phone = 'Phone seems too short';

    if (draft.date_of_birth) {
      const dob = new Date(draft.date_of_birth);
      const today = new Date();
      if (dob > new Date(today.getFullYear(), today.getMonth(), today.getDate())) {
        e.date_of_birth = 'Date of birth cannot be in the future';
      }
    }

    if (draft.is_exitus && draft.is_active) e.is_active = 'Exitus cannot be active';
    if (draft.access_portal && !draft.email?.trim()) e.access_portal = 'Email is required to enable portal access';
    return e;
  };

  // computed: form ok?
  const isValid = useMemo(() => Object.keys(errors).length === 0, [errors]);

  // change handler (checkbox-friendly)
  const handleChange = (e) => {
    const { name, type, value, checked } = e.target;
    let next = { ...form, [name]: type === 'checkbox' ? checked : value };

    // dead => force inactive
    if (name === 'is_exitus' && checked) next.is_active = false;

    setErrors(validate(next));
    setForm(next);
  };

  // submit → PUT /patients/:id
  const handleSubmit = async (e) => {
    e.preventDefault();
    const e2 = validate(form);
    setErrors(e2);
    if (Object.keys(e2).length > 0) return;

    try {
      await api.put(`/patients/${id}`, {
        first_name: form.first_name,
        last_name: form.last_name,
        email: form.email,
        phone: form.phone || null,
        address: form.address,
        date_of_birth: form.date_of_birth || null,
        record_status: form.record_status,
        is_active: form.is_active,
        is_exitus: form.is_exitus,
        access_portal: !!form.access_portal,
      });

      Swal.fire({ icon: 'success', title: 'Updated!', timer: 1500, showConfirmButton: false });
      navigate(`/patients/${id}`);
    } catch (error) {
      Swal.fire({ icon: 'error', title: 'Error', text: error.response?.data?.message || 'Failed to update patient.' });
    }
  };

  // loading skeleton
  if (loading)
    return (
      <div className="patient-container text-center mt-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );

  // inline styles: portal card (wins in light/dark)
  const accessCardStyle = {
    background: 'var(--bs-secondary-bg)',
    border: '1px solid var(--bs-border-color)',
    color: 'var(--bs-body-color)',
    padding: '16px',
    borderRadius: '12px',
    width: '100%',
  };
  const dotStyle = (on) => ({
    width: 10,
    height: 10,
    borderRadius: '50%',
    display: 'inline-block',
    background: on ? 'var(--bs-primary, #00ffa7)' : '#64748b',
    boxShadow: on ? '0 0 0 4px rgba(0,255,167,.18)' : 'none',
  });
  const switchStyle = { width: '3rem', height: '1.5rem', cursor: 'pointer' };
  const badgeStyle = (on) => ({
    fontSize: '0.8rem',
    borderRadius: '999px',
    padding: '2px 10px',
    background: on ? 'rgba(16,185,129,.15)' : 'rgba(203,213,225,.15)',
    color: on ? '#16a34a' : '#94a3b8',
  });

  // view
  return (
    <div className="patient-container mt-5">
      <div className="card shadow-sm p-4">
        <h3 className="text-primary text-center mb-4">Edit Patient</h3>

        <form onSubmit={handleSubmit} noValidate>
          {/* names */}
          <div className="row mb-3">
            <div className="col-md-6">
              <label className="form-label">First Name</label>
              <input
                type="text"
                name="first_name"
                className={`form-control ${errors.first_name ? 'is-invalid' : ''}`}
                value={form.first_name}
                onChange={handleChange}
                required
              />
              {errors.first_name && <div className="invalid-feedback">{errors.first_name}</div>}
            </div>

            <div className="col-md-6">
              <label className="form-label">Last Name</label>
              <input
                type="text"
                name="last_name"
                className={`form-control ${errors.last_name ? 'is-invalid' : ''}`}
                value={form.last_name}
                onChange={handleChange}
                required
              />
              {errors.last_name && <div className="invalid-feedback">{errors.last_name}</div>}
            </div>
          </div>

          {/* email / address */}
          <div className="row mb-3">
            <div className="col-md-6">
              <label className="form-label">Email</label>
              <input
                type="email"
                name="email"
                className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                value={form.email}
                onChange={handleChange}
                required
              />
              {errors.email && <div className="invalid-feedback">{errors.email}</div>}
            </div>

            <div className="col-md-6">
              <label className="form-label">Address</label>
              <input
                type="text"
                name="address"
                className={`form-control ${errors.address ? 'is-invalid' : ''}`}
                value={form.address}
                onChange={handleChange}
                required
              />
              {errors.address && <div className="invalid-feedback">{errors.address}</div>}
            </div>
          </div>

          {/* phone / dob */}
          <div className="row mb-3">
            <div className="col-md-6">
              <label className="form-label">Phone</label>
              <input
                type="tel"
                name="phone"
                className={`form-control ${errors.phone ? 'is-invalid' : ''}`}
                value={form.phone}
                onChange={handleChange}
                placeholder="+57 300 000 0000"
              />
              {errors.phone && <div className="invalid-feedback">{errors.phone}</div>}
            </div>

            <div className="col-md-6">
              <label className="form-label">Date of Birth</label>
              <input
                type="date"
                name="date_of_birth"
                className={`form-control ${errors.date_of_birth ? 'is-invalid' : ''}`}
                value={form.date_of_birth}
                onChange={handleChange}
              />
              {errors.date_of_birth && <div className="invalid-feedback">{errors.date_of_birth}</div>}
            </div>
          </div>

          {/* record status / portal access */}
          <div className="row mb-3">
            <div className="col-md-6">
              <label className="form-label">Record Status</label>
              <select
                name="record_status"
                className="form-select"
                value={form.record_status}
                onChange={handleChange}
              >
                <option value="open">Open</option>
                <option value="in_progress">In Progress</option>
                <option value="closed">Closed</option>
                <option value="archived">Archived</option>
              </select>
            </div>

            <div className="col-md-6 d-flex align-items-stretch">
              <div style={accessCardStyle}>
                <div className="d-flex justify-content-between align-items-center">
                  <div className="d-flex align-items-center gap-2">
                    <span style={dotStyle(form.access_portal)} />
                    <strong>Portal access</strong>
                    <span style={badgeStyle(form.access_portal)}>
                      {form.access_portal ? 'Enabled' : 'Disabled'}
                    </span>
                  </div>

                  <div className="form-check form-switch m-0">
                    <input
                      className="form-check-input"
                      style={switchStyle}
                      type="checkbox"
                      id="access_portal"
                      name="access_portal"
                      checked={form.access_portal}
                      onChange={handleChange}
                      aria-describedby="portalHelp"
                    />
                  </div>
                </div>

                <small
                  id="portalHelp"
                  className="d-block mt-2"
                  style={{ color: form.access_portal ? '#16a34a' : 'var(--bs-secondary-color)' }}
                >
                  {form.access_portal
                    ? 'The patient can sign in to the portal.'
                    : 'This patient won’t have credentials to sign in.'}
                </small>

                {errors.access_portal && (
                  <small className="text-danger d-block mt-1">{errors.access_portal}</small>
                )}
              </div>
            </div>
          </div>

          {/* flags: active / exitus */}
          <div className="row mb-2">
            <div className="col-md-6 form-check">
              <input
                className="form-check-input"
                type="checkbox"
                id="is_active"
                name="is_active"
                checked={form.is_active}
                onChange={handleChange}
                disabled={form.is_exitus}
              />
              <label className="form-check-label" htmlFor="is_active">
                Active
              </label>
              {errors.is_active && <div className="text-danger small">{errors.is_active}</div>}
            </div>

            <div className="col-md-6 form-check">
              <input
                className="form-check-input"
                type="checkbox"
                id="is_exitus"
                name="is_exitus"
                checked={form.is_exitus}
                onChange={handleChange}
              />
              <label className="form-check-label" htmlFor="is_exitus">
                Exitus (deceased)
              </label>
            </div>
          </div>

          {/* actions */}
          <div className="d-flex justify-content-center gap-3 mt-4">
            <button type="submit" className="btn btn-primary px-4" disabled={!isValid}>
              💾 Save Changes
            </button>
            <Link to={`/patients/${id}`} className="btn btn-secondary">
              ⬅️ Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
