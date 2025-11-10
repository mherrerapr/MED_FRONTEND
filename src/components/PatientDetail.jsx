// PatientDetail: patient record + notes. Minimal dev comments only.

import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api, { fetchNotes, createNote, deleteNote } from '../services/api';
import RecordStatusBadge from './RecordStatusBadge';
import PatientStateBadges from './PatientStateBadges';
import { prettyDate, calcAge } from '../utils/date';
import Swal from 'sweetalert2';
import 'sweetalert2/dist/sweetalert2.min.css';

export default function PatientDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  // state
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState([]);
  const [note, setNote] = useState('');

  // fetch patient + notes
  useEffect(() => {
    Promise.all([
      api.get(`/patients/${id}`),
      fetchNotes(id).catch(() => ({ data: [] })),
    ])
      .then(([pRes, nRes]) => {
        setPatient(pRes.data);
        setNotes(nRes.data || []);
      })
      .catch(() => {
        Swal.fire({ icon: 'error', title: 'Error', text: 'Failed to load patient data.' });
      })
      .finally(() => setLoading(false));
  }, [id]);

  // delete patient
  const handleDelete = async () => {
    const res = await Swal.fire({
      title: 'Delete patient?',
      text: 'This action cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
    });
    if (!res.isConfirmed) return;

    try {
      await api.delete(`/patients/${id}`);
      Swal.fire({ icon: 'success', title: 'Deleted!', timer: 1200, showConfirmButton: false });
      navigate('/dashboard');
    } catch {
      Swal.fire({ icon: 'error', title: 'Error', text: 'Failed to delete patient.' });
    }
  };

  // add note
  const addNote = async () => {
    const t = note.trim();
    if (!t) return;
    try {
      const { data } = await createNote(id, t);
      setNotes([data, ...notes]);
      setNote('');
    } catch {
      Swal.fire({ icon: 'error', title: 'Error', text: 'Could not add note.' });
    }
  };

  // remove note
  const removeNote = async (nid) => {
    const res = await Swal.fire({
      title: 'Remove note?',
      icon: 'warning',
      showCancelButton: true,
    });
    if (!res.isConfirmed) return;

    try {
      await deleteNote(id, nid);
      setNotes(notes.filter((n) => n.id !== nid));
    } catch {
      Swal.fire({ icon: 'error', title: 'Error', text: 'Could not remove note.' });
    }
  };

  // loading
  if (loading) {
    return (
      <div className="patient-container text-center mt-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }
  if (!patient) return null;

  // vm
  const dobTxt = patient.date_of_birth ? prettyDate(patient.date_of_birth) : '—';
  const ageTxt = patient.date_of_birth ? `(${calcAge(patient.date_of_birth)}y)` : '';

  return (
    <div className="patient-container">
      {/* card: patient */}
      <div className="card shadow-sm p-4 detail-card">
        <h3 className="text-primary text-center detail-title">Patient Record</h3>

        {/* grid: 2 cols (desktop), 1 col (mobile) */}
        <div className="detail-grid-2">
          <p className="detail-line">
            <span className="detail-label">First Name:</span> {patient.first_name}
          </p>
          <p className="detail-line">
            <span className="detail-label">Last Name:</span> {patient.last_name}
          </p>

          <p className="detail-line">
            <span className="detail-label">Email:</span> {patient.email}
          </p>
          <p className="detail-line">
            <span className="detail-label">Address:</span> {patient.address || '—'}
          </p>

          <p className="detail-line">
            <span className="detail-label">Date of Birth:</span> {dobTxt}{' '}
            {ageTxt && <span className="text-muted">{ageTxt}</span>}
          </p>
          <p className="detail-line">
            <span className="detail-label">Status:</span>{' '}
            <RecordStatusBadge status={patient.record_status} />
          </p>

          <p className="detail-line">
            <span className="detail-label">State:</span>{' '}
            <PatientStateBadges isActive={patient.is_active} isExitus={patient.is_exitus} />
          </p>
          <p className="detail-line">
            <span className="detail-label">Phone: </span> {patient.phone}
          </p>
        </div>

        {/* actions */}
        <div className="d-flex justify-content-center gap-3 mt-4 detail-actions">
          <Link className="btn btn-primary" to={`/patients/edit/${patient.id}`} title="Edit patient">
            ✏️ Edit
          </Link>

          <button className="btn btn-outline-danger" onClick={handleDelete} title="Delete patient">
            🗑️ Delete
          </button>

          <button type="button" className="btn btn-secondary" onClick={() => navigate('/dashboard')} title="Back">
            ⬅️ Back
          </button>
        </div>
      </div>

      {/* notes */}
      <div className="card shadow-sm p-4 notes-card">
        <h5 className="mb-3">Medical Notes</h5>

        {/* input + add */}
        <div className="d-grid gap-2" style={{ gridTemplateColumns: '1fr auto' }}>
          <input
            className="form-control note-input"
            placeholder="Add a note..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addNote()}
          />
          <button className="btn btn-primary" onClick={addNote}>
            Add
          </button>
        </div>

        {/* list */}
        {notes.length === 0 ? (
          <div className="text-muted mt-3">No notes yet.</div>
        ) : (
          <ul className="list-unstyled mt-3 mb-0">
            {notes.map((n) => (
              <li key={n.id} className="note-item d-flex justify-content-between align-items-start">
                <div>
                  <div className="note-text">{n.note}</div>
                  <small className="text-muted">{prettyDate(n.created_at)}</small>
                </div>
                <button className="btn btn-sm btn-outline-danger" onClick={() => removeNote(n.id)}>
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
