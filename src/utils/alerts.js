// sweetalert2 helpers (alerts + toasts + loaders)

import Swal from 'sweetalert2';
import 'sweetalert2/dist/sweetalert2.min.css';

// --- modals ---
export const showSuccess = (title, text) =>
  Swal.fire({ icon: 'success', title, text, confirmButtonColor: '#0d6efd', background: '#fff' });

export const showError = (title, text) =>
  Swal.fire({ icon: 'error', title, text, confirmButtonColor: '#dc3545', background: '#fff' });

export const showInfo = (title, text) =>
  Swal.fire({ icon: 'info', title, text, confirmButtonColor: '#0dcaf0', background: '#fff' });

// --- confirm dialog ---
export const confirm = (title = 'Are you sure?', text = 'This action cannot be undone.') =>
  Swal.fire({
    title,
    text,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Yes, confirm',
    cancelButtonText: 'Cancel',
    confirmButtonColor: '#d33',
    cancelButtonColor: '#6c757d',
    background: '#fff',
  });

// --- toast setup ---
const Toast = Swal.mixin({
  toast: true,
  position: 'top-end',
  showConfirmButton: false,
  timer: 2800,
  timerProgressBar: true,
});

export const toastSuccess = (msg = 'Done!') => Toast.fire({ icon: 'success', title: msg });
export const toastError = (msg = 'Something went wrong') => Toast.fire({ icon: 'error', title: msg });
export const toastInfo = (msg = 'Info') => Toast.fire({ icon: 'info', title: msg });

// --- loading overlay ---
export const showLoading = (msg = 'Please wait...') =>
  Swal.fire({
    title: msg,
    allowOutsideClick: false,
    didOpen: () => Swal.showLoading(),
    background: '#fff',
  });

export const hideLoading = () => Swal.close();

// --- axios error helper ---
export const apiError = (err, fallback = 'Operation failed') => {
  const msg = err?.response?.data?.message || err?.message || fallback;
  return showError('Error', msg);
};

export default {
  showSuccess,
  showError,
  showInfo,
  confirm,
  toastSuccess,
  toastError,
  toastInfo,
  showLoading,
  hideLoading,
  apiError,
};
