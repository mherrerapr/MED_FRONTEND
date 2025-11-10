// Register.jsx — patient creation form with optional portal access

import React, { useMemo, useState } from 'react';
import api from '../services/api';
import { Link, useNavigate } from 'react-router-dom';
import { showSuccess, showError } from '../utils/alerts';

// secure random password generator (excludes confusing chars)
function genPassword(len = 12) {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*_-';
  const buf = new Uint32Array(len);
  (window.crypto || window.msCrypto).getRandomValues(buf);
  let out = '';
  for (let i = 0; i < len; i++) out += alphabet[buf[i] % alphabet.length];
  return out;
}

export default function Register() {
  const navigate = useNavigate();
  // checks if user already logged in → redirect logic after save
  const loggedIn = useMemo(() => Boolean(localStorage.getItem('token')), []);

  // form state
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    address: '',
    date_of_birth: '',
    access_portal: false, // portal access toggle
  });

  const [error, setError] = useState(null);

  // generic input handler
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  // main submit handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    try {
      // payload sanitized before sending
      const payload = {
        first_name: form.first_name,
        last_name: form.last_name,
        email: form.email,
        phone: form.phone || null,
        address: form.address || null,
        date_of_birth: form.date_of_birth || null,
        record_status: 'open',
        is_active: true,
        is_exitus: false,
        access_portal: !!form.access_portal,
        password: form.access_portal ? genPassword() : null, // generate if needed
      };

      await api.post('/patients', payload);

      showSuccess('Patient Registered', 'The new patient was added successfully!');
      navigate(loggedIn ? '/dashboard' : '/login');
    } catch (err) {
      const msg = err?.response?.data?.message || 'Error registering';
      setError(msg);
      showError('Registration failed', msg);
    }
  };

  return (
    <div className="d-flex align-items-center justify-content-center" style={{ minHeight: '100vh' }}>
      <div className="card p-4" style={{ width: '100%', maxWidth: '640px' }}>
        <h3 className="text-center mb-3">Create Patient</h3>

        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handleSubmit}>
          {/* first + last names */}
          <div className="row">
            <div className="col-md-6 mb-3">
              <label className="form-label">First name</label>
              <input
                name="first_name"
                className="form-control"
                value={form.first_name}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-md-6 mb-3">
              <label className="form-label">Last name</label>
              <input
                name="last_name"
                className="form-control"
                value={form.last_name}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {/* email + dob */}
          <div className="row">
            <div className="col-md-6 mb-3">
              <label className="form-label">Email</label>
              <input
                name="email"
                type="email"
                className="form-control"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-md-6 mb-3">
              <label className="form-label">Date of Birth</label>
              <input
                type="date"
                name="date_of_birth"
                className="form-control"
                value={form.date_of_birth}
                onChange={handleChange}
              />
            </div>
          </div>

          {/* phone */}
          <div className="mb-3">
            <label className="form-label">Phone</label>
            <input
              name="phone"
              type="tel"
              className="form-control"
              value={form.phone}
              onChange={handleChange}
              placeholder="+57 300 000 0000"
            />
          </div>

          {/* address */}
          <div className="mb-3">
            <label className="form-label">Address</label>
            <input
              name="address"
              className="form-control"
              value={form.address}
              onChange={handleChange}
            />
          </div>

          {/* portal access toggle */}
          <div className="mb-2 d-flex align-items-center justify-content-between">
            <div className="form-check form-switch">
              <input
                className="form-check-input"
                type="checkbox"
                role="switch"
                id="access_portal"
                name="access_portal"
                checked={form.access_portal}
                onChange={handleChange}
              />
              <label className="form-check-label" htmlFor="access_portal">
                Access to portal
              </label>
            </div>
            {/* subtle hint text */}
            <small className="text-muted ms-2">
              {form.access_portal
                ? 'A secure password will be auto-generated'
                : 'No login will be created'}
            </small>
          </div>

          {/* action buttons */}
          <div className="d-flex justify-content-center gap-3 mt-4">
            <button type="submit" className="btn btn-primary">💾 Save</button>
            <button
              type="button"
              onClick={() => (loggedIn ? navigate(-1) : navigate('/login'))}
              className="btn btn-secondary"
              title="Cancel"
            >
              ⬅️ Cancel
            </button>
          </div>

          {/* login link (if not logged in) */}
          {!loggedIn && (
            <p className="mt-3 text-center">
              Already registered? <Link to="/login">Login</Link>
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
