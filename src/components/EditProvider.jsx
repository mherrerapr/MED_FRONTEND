import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Swal from 'sweetalert2';
import api from '../services/api';

export default function EditProvider() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    display_name: '',
    specialty: '',
    email: '',
    phone: '',
    photo_url: ''
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // === Cargar datos del proveedor ===
  useEffect(() => {
    api.get(`/providers/${id}`)
      .then(res => {
        const p = res.data || {};
        setForm({
          first_name: p.first_name ?? '',
          last_name: p.last_name ?? '',
          display_name: p.display_name ?? '',
          specialty: p.specialty ?? '',
          email: p.email ?? '',
          phone: p.phone ?? '',
          photo_url: p.photo_url ?? ''
        });
      })
      .catch(() => {
        const msg = 'No se pudo cargar la información del proveedor.';
        setError(msg);
        Swal.fire('Error', msg, 'error');
      })
      .finally(() => setLoading(false));
  }, [id]);

  // === Manejadores ===
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    const payload = {
      ...form,
      first_name: form.first_name.trim(),
      last_name: form.last_name.trim(),
      display_name: (form.display_name || `${form.first_name} ${form.last_name}`).trim(),
      specialty: form.specialty.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      photo_url: form.photo_url.trim(),
    };

    try {
      await api.put(`/providers/${id}`, payload);
      await Swal.fire({
        icon: 'success',
        title: 'Proveedor actualizado correctamente',
        timer: 1300,
        showConfirmButton: false
      });
      navigate('/providers');
    } catch (err) {
      const msg = err?.response?.data?.message || 'No se pudo actualizar el proveedor.';
      setError(msg);
      Swal.fire('Error', msg, 'error');
    }
  };

  // === Loading spinner ===
  if (loading) {
    return (
      <div className="patient-container text-center mt-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Cargando...</span>
        </div>
      </div>
    );
  }

  // === UI ===
  return (
    <div className="d-flex align-items-center justify-content-center" style={{ minHeight: '100vh' }}>
      <div className="card p-4 shadow-sm" style={{ width: '100%', maxWidth: 640 }}>
        <h3 className="text-center text-primary mb-3">Edit Provider</h3>

        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handleSubmit} noValidate>
          {/* Nombre y Apellido */}
          <div className="row">
            <div className="col-md-6 mb-3">
              <label className="form-label">First Name</label>
              <input
                type="text"
                name="first_name"
                className="form-control"
                value={form.first_name}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-md-6 mb-3">
              <label className="form-label">Last Name</label>
              <input
                type="text"
                name="last_name"
                className="form-control"
                value={form.last_name}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {/* Display Name */}
          <div className="mb-3">
            <label className="form-label">Display Name</label>
            <input
              type="text"
              name="display_name"
              className="form-control"
              value={form.display_name}
              onChange={handleChange}
              placeholder="Si lo dejas vacío, se tomará First + Last name"
            />
          </div>

          {/* Especialidad */}
          <div className="mb-3">
            <label className="form-label">Specialty</label>
            <input
              type="text"
              name="specialty"
              className="form-control"
              value={form.specialty}
              onChange={handleChange}
              placeholder="Ej. Cardiología, Pediatría..."
            />
          </div>

          {/* Email y Teléfono */}
          <div className="row">
            <div className="col-md-6 mb-3">
              <label className="form-label">Email</label>
              <input
                type="email"
                name="email"
                className="form-control"
                value={form.email}
                onChange={handleChange}
              />
            </div>
            <div className="col-md-6 mb-3">
              <label className="form-label">Phone</label>
              <input
                type="text"
                name="phone"
                className="form-control"
                value={form.phone}
                onChange={handleChange}
                placeholder="+57 300 000 0000"
              />
            </div>
          </div>

          {/* Foto */}
          <div className="mb-3">
            <label className="form-label">Photo URL</label>
            <input
              type="text"
              name="photo_url"
              className="form-control"
              value={form.photo_url}
              onChange={handleChange}
              placeholder="https://…"
            />
          </div>

          {/* Botones */}
          <div className="d-flex justify-content-center gap-3 mt-4">
            <button type="submit" className="btn btn-primary">💾 Save</button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate(-1)}
              title="Volver"
            >
              ⬅️ Back
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
