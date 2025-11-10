// ProviderDetail: single provider view w/ delete flow + inline styling parity with PatientDetail.
// todo: move styles to css module or tailwind later.

import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import Swal from 'sweetalert2';

export default function ProviderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [provider, setProvider] = useState(null);
  const [loading, setLoading] = useState(true);

  // fetch provider on mount
  useEffect(() => {
    api.get(`/providers/${id}`)
      .then(res => setProvider(res.data))
      .catch(err => {
        console.error(err);
        Swal.fire('Error', 'Failed to load provider', 'error');
      })
      .finally(() => setLoading(false));
  }, [id]);

  // delete provider
  const handleDelete = async () => {
    const result = await Swal.fire({
      title: 'Delete provider?',
      text: 'This action cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete',
      cancelButtonText: 'Cancel',
      reverseButtons: true,
      buttonsStyling: false,
      customClass: {
        confirmButton: 'btn btn-danger',
        cancelButton: 'btn btn-secondary me-2'
      }
    });

    if (!result.isConfirmed) return;

    try {
      await api.delete(`/providers/${id}`);
      await Swal.fire({
        title: 'Deleted',
        text: 'Provider successfully removed.',
        icon: 'success',
        timer: 1300,
        showConfirmButton: false
      });
      navigate('/providers');
    } catch (error) {
      console.error('Error deleting provider:', error);
      Swal.fire('Error', 'Failed to delete provider', 'error');
    }
  };

  // loading state
  if (loading) {
    return (
      <div className="patient-container text-center mt-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading…</span>
        </div>
      </div>
    );
  }
  if (!provider) return null;

  return (
    <div className="patient-container">
      {/* local styling for visual parity */}
      <style>{`
        .rd-card {
          border-radius:14px;
        }
        .rd-title {
          text-align:center;
          margin-bottom:16px;
        }
        .rd-grid {
          display:grid;
          grid-template-columns: repeat(2, minmax(0,1fr));
          gap:14px 24px;
        }
        @media (max-width:768px){
          .rd-grid{ grid-template-columns:1fr; }
        }
        .rd-field {
          background:rgba(16,24,40,.04);
          border:1px solid rgba(16,24,40,.08);
          border-radius:10px;
          padding:10px 12px;
        }
        .rd-label {
          font-weight:600;
          color:#6b7280;
          margin-right:6px;
        }
        .theme-dark .rd-field {
          background:rgba(255,255,255,.04);
          border-color:#1f2a44;
        }
        .theme-dark .rd-label { color:#9aa4b2; }
        .rd-avatar {
          width:96px;
          height:96px;
          object-fit:cover;
          border-radius:50%;
          border:2px solid rgba(0,0,0,.06);
        }
        .theme-dark .rd-avatar { border-color:#1f2a44; }
      `}</style>

      <div className="card shadow-sm p-4 rd-card">
        {/* avatar + title */}
        <div className="d-flex flex-column align-items-center mb-2">
          {provider.photo_url && (
            <img className="rd-avatar mb-2" src={provider.photo_url} alt={provider.display_name || 'Provider'} />
          )}
          <h3 className="text-primary rd-title">Provider Record</h3>
        </div>

        {/* info grid */}
        <div className="rd-grid">
          <div className="rd-field">
            <span className="rd-label">First Name:</span>
            <span>{provider.first_name || '—'}</span>
          </div>
          <div className="rd-field">
            <span className="rd-label">Last Name:</span>
            <span>{provider.last_name || '—'}</span>
          </div>
          <div className="rd-field">
            <span className="rd-label">Display Name:</span>
            <span>{provider.display_name || '—'}</span>
          </div>
          <div className="rd-field">
            <span className="rd-label">Specialty:</span>
            <span>{provider.specialty || '—'}</span>
          </div>
          <div className="rd-field">
            <span className="rd-label">Email:</span>
            <span>{provider.email || '—'}</span>
          </div>
          <div className="rd-field">
            <span className="rd-label">Phone:</span>
            <span>{provider.phone || '—'}</span>
          </div>
        </div>

        {/* actions */}
        <div className="d-flex justify-content-center gap-3 mt-4">
          <Link className="btn btn-primary" to={`/providers/edit/${provider.id}`}>✏️ Edit</Link>
          <button className="btn btn-outline-danger" onClick={handleDelete}>🗑️ Delete</button>
          <Link className="btn btn-secondary" to="/providers">⬅️ Back</Link>
        </div>
      </div>
    </div>
  );
}
