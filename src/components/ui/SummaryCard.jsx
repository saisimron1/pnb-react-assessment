import React from 'react';
const SummaryCard = ({ title, value, icon, variant }) => {
  return (
    <div className={`summary-card-v2 ${variant}`}>
      <div className="card-icon-circle">
        {icon}
      </div>
      <div className="card-content-v2">
        <span className="card-title-v2">{title}</span>
        <h2 className="card-value-v2">{value}</h2>
      </div>
    </div>
  );
};

export default SummaryCard;
