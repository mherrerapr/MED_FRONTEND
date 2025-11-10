// RecordStatusBadge: tiny pure badge renderer for patient record states.
// maps backend enum → label, uses .badge-* classes from styles.css.

import React from 'react';
import PropTypes from 'prop-types';

export default function RecordStatusBadge({ status, className = '' }) {
  const normalized = (status || '').toLowerCase();

  const labelMap = {
    open: 'Open',
    in_progress: 'In Progress',
    closed: 'Closed',
    archived: 'Archived',
  };

  const valid = ['open', 'in_progress', 'closed', 'archived'];
  const key = valid.includes(normalized) ? normalized : 'closed';

  return (
    <span className={`badge badge-${key} ${className}`.trim()}>
      {labelMap[key]}
    </span>
  );
}

RecordStatusBadge.propTypes = {
  status: PropTypes.string,
  className: PropTypes.string,
};
