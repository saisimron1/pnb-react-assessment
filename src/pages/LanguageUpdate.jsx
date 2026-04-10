import React, { useState, useEffect } from 'react';
import { useVPA } from '../context/VPAContext';
import { Check } from 'lucide-react';

const LanguageUpdate = () => {
  const { selectedVpa } = useVPA();
  
  // States matching exactly with the screenshots provided
  const [currentLang, setCurrentLang] = useState('Odia'); // Mocked initial as per Figma
  const [selectedLang, setSelectedLang] = useState('');
  const [availableLangs, setAvailableLangs] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Step 1: On entering page -> currentLanguage
  useEffect(() => {
    // TODO: Replace with real API
    setCurrentLang('Odia');
  }, []);

  // Step 2: On clicking select -> fetch available
  const handleDropdownClick = () => {
    if (availableLangs.length === 0) {
      // TODO: Replace with apiService.fetchAllLanguage() 
      setAvailableLangs([
        "Odia", "Tamil", "Bengali", "Telugu", 
        "Marathi", "English", "Gujarati", 
        "Assamese", "Punjabi", "Malayalam", "Kannada"
      ]);
    }
  };

  // Step 3: On Update click -> UpdateLanguage
  const handleUpdateClick = () => {
    setIsLoading(true);
    // TODO: Replace with actual UpdateLanguage mutation
    setTimeout(() => {
      setIsLoading(false);
      setCurrentLang(selectedLang || currentLang);
      setIsModalOpen(true);
    }, 600);
  };

  const handleCancel = () => {
    setSelectedLang('');
  };

  return (
    <div style={{ padding: '32px', backgroundColor: '#f8f9fa', minHeight: '100%', position: 'relative' }}>
      <h1 style={{ margin: '0 0 24px 0', fontSize: '20px', fontWeight: '700', color: '#1A1A1A' }}>
        Language Update
      </h1>

      {/* Main Form Card */}
      <div style={{ backgroundColor: 'white', padding: '32px', borderRadius: '4px', border: '1px solid #EAEAEA' }}>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '32px' }}>
          
          {/* Row 1 - Left: VPA ID */}
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: '500', color: '#888', marginBottom: '8px' }}>
              VPA ID
            </label>
            <input 
              type="text"
              disabled
              value={selectedVpa?.vpa_id || '3456789pabaitra@pnb'}
              style={{
                width: '100%', padding: '12px 16px', backgroundColor: '#F9F9F9', border: '1px solid #E6E6E6',
                borderRadius: '4px', fontSize: '14px', color: '#333', outline: 'none'
              }}
            />
          </div>

          {/* Row 1 - Right: Device Serial Number */}
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: '500', color: '#888', marginBottom: '8px' }}>
              Device Serial Number
            </label>
            <input 
              type="text"
              disabled
              value={selectedVpa?.terminal_id || '9003567823456'}
              style={{
                width: '100%', padding: '12px 16px', backgroundColor: '#F9F9F9', border: '1px solid #E6E6E6',
                borderRadius: '4px', fontSize: '14px', color: '#333', outline: 'none'
              }}
            />
          </div>

          {/* Row 2 - Left: Current Language */}
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: '500', color: '#888', marginBottom: '8px' }}>
              Current Language
            </label>
            <input 
              type="text"
              disabled
              value={currentLang}
              style={{
                width: '100%', padding: '12px 16px', backgroundColor: '#F9F9F9', border: '1px solid #E6E6E6',
                borderRadius: '4px', fontSize: '14px', color: '#333', outline: 'none'
              }}
            />
          </div>

          {/* Row 2 - Right: Language Update Dropdown */}
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: '500', color: '#888', marginBottom: '8px' }}>
              Language Update
            </label>
            <div style={{ position: 'relative' }}>
              <select 
                value={selectedLang}
                onChange={(e) => setSelectedLang(e.target.value)}
                onFocus={handleDropdownClick}
                onClick={handleDropdownClick}
                style={{
                  width: '100%', padding: '12px 16px', backgroundColor: 'white', border: '1px solid #E6E6E6',
                  borderRadius: '4px', fontSize: '14px', color: '#888', outline: 'none', appearance: 'none', cursor: 'pointer'
                }}
              >
                <option value="" disabled hidden>Select Language Update</option>
                {availableLangs.map(lang => (
                  <option key={lang} value={lang} style={{ color: '#333' }}>{lang}</option>
                ))}
              </select>
              {/* Fake dropdown arrow to match design exactly */}
              <div style={{ position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', borderLeft: '4px solid transparent', borderRight: '4px solid transparent', borderTop: '4px solid #888' }} />
            </div>
          </div>

        </div>

        {/* Form Actions */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '24px', marginTop: '48px' }}>
          <button 
            onClick={handleCancel}
            style={{ 
              backgroundColor: 'transparent', border: 'none', color: '#E13B3B', 
              fontSize: '14px', fontWeight: '600', cursor: 'pointer' 
            }}
          >
            Cancel
          </button>
          
          <button 
            onClick={handleUpdateClick}
            disabled={!selectedLang || isLoading}
            style={{ 
              backgroundColor: '#A01E35', border: 'none', color: 'white', borderRadius: '4px',
              padding: '10px 24px', fontSize: '14px', fontWeight: '500', cursor: (!selectedLang || isLoading) ? 'not-allowed' : 'pointer',
              opacity: (!selectedLang || isLoading) ? 0.7 : 1, transition: 'opacity 0.2s'
            }}
          >
            {isLoading ? 'Updating...' : 'Update'}
          </button>
        </div>
      </div>

      {/* Success Modal Overlay */}
      {isModalOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, 
          backgroundColor: 'rgba(0, 0, 0, 0.4)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div style={{
            backgroundColor: 'white', width: '400px', borderRadius: '4px',
            boxShadow: '0 4px 20px rgba(0,0,0,0.15)', padding: '0', overflow: 'hidden'
          }}>
            
            <div style={{ padding: '32px 32px 40px', textAlign: 'center' }}>
              <p style={{ margin: '0 0 24px 0', fontSize: '16px', fontWeight: '500', color: '#333', lineHeight: '1.4' }}>
                Language update request<br />Initiated Successfully
              </p>
              
              <div style={{ 
                width: '72px', height: '72px', borderRadius: '50%', border: '4px solid #bbf7d0',
                backgroundColor: '#f0fdf4', display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto' 
              }}>
                <div style={{ 
                  width: '56px', height: '56px', borderRadius: '50%', backgroundColor: '#4ADE80',
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  <Check size={32} color="white" strokeWidth={3} />
                </div>
              </div>
            </div>

            <div style={{ padding: '0 32px 32px' }}>
              <button 
                onClick={() => setIsModalOpen(false)}
                style={{
                  width: '100%', backgroundColor: '#A01E35', border: 'none', color: 'white',
                  borderRadius: '4px', padding: '12px 0', fontSize: '14px', fontWeight: '500', cursor: 'pointer'
                }}
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default LanguageUpdate;
