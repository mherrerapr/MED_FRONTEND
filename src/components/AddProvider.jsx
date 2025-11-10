// form to create a provider (lean, predictable, no magic)
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function AddProvider() {
  // local form state only; backend does the real validation
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    display_name: '',
    specialty: '',
    email: '',
    phone: '',
    photo_url: ''
  });
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  // controlled inputs
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  // submit -> normalize whitespace -> POST -> go back to list
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    setSubmitting(true);

    try {
      const payload = {
        ...form,
        first_name: (form.first_name || '').trim(),
        last_name: (form.last_name || '').trim(),
        specialty: (form.specialty || '').trim(),
        email: (form.email || '').trim(),
        phone: (form.phone || '').trim(),
        photo_url: (form.photo_url || '').trim(),
        // fallback: if display_name empty, compose from first/last
        display_name:
          (form.display_name || '').trim() ||
          `${form.first_name || ''} ${form.last_name || ''}`.trim(),
      };

      await api.post('/providers', payload);
      navigate('/providers');
    } catch (err) {
      // surface backend message if present
      const msg = err?.response?.data?.message || 'Error creating provider';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="d-flex align-items-center justify-content-center"
      style={{ minHeight: '100vh' }}
    >
      <div className="card p-4" style={{ width: '100%', maxWidth: 720 }}>
        <h3 className="text-center mb-3 text-primary">Create Provider</h3>

        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handleSubmit} noValidate>
          {/* name */}
          <div className="row">
            <div className="col-md-6 mb-3">
              <label className="form-label">First Name</label>
              <input
                type="text"
                className="form-control"
                name="first_name"
                value={form.first_name}
                onChange={handleChange}
                required
                autoFocus
              />
            </div>
            <div className="col-md-6 mb-3">
              <label className="form-label">Last Name</label>
              <input
                type="text"
                className="form-control"
                name="last_name"
                value={form.last_name}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {/* display name (optional) */}
          <div className="mb-3">
            <label className="form-label">Display Name</label>
            <input
              type="text"
              className="form-control"
              name="display_name"
              value={form.display_name}
              onChange={handleChange}
              placeholder="If empty, we’ll use First Name + Last Name"
            />
          </div>

          {/* specialty */}
          <div className="mb-3">
            <label className="form-label">Specialty</label>
            <input
              type="text"
              className="form-control"
              name="specialty"
              value={form.specialty}
              onChange={handleChange}
            />
          </div>

          {/* email */}
          <div className="mb-3">
            <label className="form-label">Email</label>
            <input
              type="email"
              className="form-control"
              name="email"
              value={form.email}
              onChange={handleChange}
            />
          </div>

          {/* phone */}
          <div className="mb-3">
            <label className="form-label">Phone</label>
            <input
              type="text"
              className="form-control"
              name="phone"
              value={form.phone}
              onChange={handleChange}
            />
          </div>

          {/* photo url */}
          <div className="mb-3">
            <label className="form-label">Photo URL</label>
            <input
              type="text"
              className="form-control"
              name="photo_url"
              value={form.photo_url}
              onChange={handleChange}
            />
          </div>

          {/* actions */}
          <div className="d-flex justify-content-center gap-3 mt-4">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? 'Guardando…' : '💾 Save'}
            </button>

            <button
              type="button"
              onClick={() => navigate('/providers')}
              className="btn btn-secondary"
              disabled={submitting}
              title="Back to list"
            >
              ⬅️ Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
