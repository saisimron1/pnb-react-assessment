import React, { useState } from 'react';
import { useVPA } from '../../context/VPAContext';
import './VPASelectModal.css';

const VPASelectModal = () => {
  const { vpaList, selectedVpa, selectVpa, isVpaModalOpen, setIsVpaModalOpen } = useVPA();
  const [tempSelected, setTempSelected] = React.useState(selectedVpa || vpaList[0]);

  React.useEffect(() => {
    if (vpaList.length > 0 && !tempSelected) {
      setTempSelected(selectedVpa || vpaList[0]);
    }
  }, [vpaList, selectedVpa]);

  if (!isVpaModalOpen) return null;

  const handleProceed = () => {
    if (tempSelected) {
      selectVpa(tempSelected);
    }
  };

  const handleCancel = () => {
    setIsVpaModalOpen(false);
  };

  return (
    <div className="vpa-modal-overlay">
      <div className="vpa-modal-container">
        <div className="vpa-modal-header">
          <h2>Select VPA</h2>
        </div>
        <div className="vpa-modal-body">
          <p>Select a VPA to Proceed</p>
          <div className="vpa-list">
            {vpaList.map((vpa) => (
              <div 
                key={vpa.vpa_id} 
                className={`vpa-item ${tempSelected?.vpa_id === vpa.vpa_id ? 'selected' : ''}`}
                onClick={() => setTempSelected(vpa)}
              >
                <div className="vpa-radio">
                  <div className="vpa-radio-inner"></div>
                </div>
                <span className="vpa-id">{vpa.vpa_id}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="vpa-modal-footer">
          <button className="btn-cancel" onClick={handleCancel}>Cancel</button>
          <button className="btn-proceed" onClick={handleProceed}>Proceed</button>
        </div>
      </div>
    </div>
  );
};

export default VPASelectModal;
