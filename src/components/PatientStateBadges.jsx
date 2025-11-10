// PatientStateBadges: tiny dumb component rendering visual status flags.
// tip: these badge classes come from styles.css → badge-active / -inactive / -exitus.

import React from 'react';
import PropTypes from 'prop-types';

export default function PatientStateBadges({ isActive, isExitus, className = '' }) {
  return (
    <div className={`d-inline-flex align-items-center gap-1 ${className}`.trim()}>
      {isActive
        ? <span className="badge badge-active">Active</span>
        : <span className="badge badge-inactive">Inactive</span>}
      {isExitus && <span className="badge badge-exitus">Exitus</span>}
    </div>
  );
}

PatientStateBadges.propTypes = {
  isActive: PropTypes.bool,
  isExitus: PropTypes.bool,
  className: PropTypes.string,
};
