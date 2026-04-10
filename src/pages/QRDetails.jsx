import React, { useState, useEffect } from 'react';
import { useVPA } from '../context/VPAContext';
import { apiService } from '../services/apiService';
import { AlertCircle, RefreshCw } from 'lucide-react';

const QRDetails = () => {
  const { selectedVpa } = useVPA();
  const [qrType, setQrType] = useState('static'); // 'static' | 'dynamic'
  const [qrImage, setQrImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchQR = async () => {
      if (!selectedVpa?.vpa_id || !selectedVpa?.qr_string) return;
      
      setLoading(true);
      setError('');
      setQrImage(null);
      
      try {
        const res = await apiService.fetchQRCodeBase64(selectedVpa.qr_string);
        // The API returns { "base64Image": "..." } or directly the object under data
        const dataStr = res.data?.base64Image || res.data?.data?.base64Image || res.data?.data || res.data;
        
        if (typeof dataStr === 'string') {
          // If the backend returns raw base64 without prefix
          if (dataStr.startsWith('iVBOR') || !dataStr.startsWith('data:')) {
            setQrImage(`data:image/png;base64,${dataStr}`);
          } else {
            setQrImage(dataStr);
          }
        } else {
          setError('Invalid QR format received from server.');
        }
      } catch (err) {
        console.error('Failed to fetch QR:', err);
        setError('Failed to load QR code. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchQR();
  }, [selectedVpa, qrType]);

  const handleDownload = () => {
    if (!qrImage) return;
    const link = document.createElement('a');
    link.href = qrImage;
    link.download = `QR_${selectedVpa.vpa_id}.png`;
    link.click();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100%', backgroundColor: '#f8f9fa', padding: '32px' }}>
      
      <h1 style={{ margin: '0 0 24px 0', fontSize: '20px', fontWeight: '700', color: '#1A1A1A' }}>
        QR Details
      </h1>

      {/* ── Filter Card ─────────────────────────────────────── */}
      <div style={{ backgroundColor: 'white', padding: '24px 32px', borderRadius: '8px', marginBottom: '24px', border: '1px solid #EAEAEA' }}>
        <p style={{ margin: '0 0 16px 0', fontSize: '14px', color: '#666', fontWeight: '500' }}>
          Select The Type of QR
        </p>

        <div style={{ display: 'flex', gap: '24px' }}>
          {[{ val: 'static', label: 'Static' }, { val: 'dynamic', label: 'Dynamic' }].map(({ val, label }) => {
            const isDisabled = val === 'dynamic';
            return (
              <label key={val} style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: isDisabled ? 'not-allowed' : 'pointer', fontSize: '14px', color: isDisabled ? '#999' : '#333', opacity: isDisabled ? 0.6 : 1 }}>
                <div style={{ 
                  width: '16px', height: '16px', borderRadius: '50%', border: qrType === val ? '5px solid #A01E35' : '1px solid #CCC',
                  backgroundColor: isDisabled ? '#F5F5F5' : 'white', display: 'inline-block', boxSizing: 'border-box', transition: 'all 0.2s'
                }} />
                <input 
                  type="radio" 
                  name="qrType" 
                  value={val} 
                  checked={qrType === val}
                  onChange={(e) => !isDisabled && setQrType(e.target.value)}
                  disabled={isDisabled}
                  style={{ display: 'none' }}
                />
                {label} {isDisabled && '(Coming Soon)'}
              </label>
            );
          })}
        </div>
      </div>

      {/* ── QR Display Card ─────────────────────────────────────────── */}
      <div style={{ backgroundColor: 'white', borderRadius: '8px', border: '1px solid #EAEAEA', flex: 1, display: 'flex', justifyContent: 'center', padding: '40px' }}>
        
        {loading ? (
          <div style={{ padding: '64px', textAlign: 'center', color: '#666' }}>
            <RefreshCw size={32} style={{ marginBottom: '16px', color: '#A01E35', animation: 'spin 1s linear infinite' }} />
            <p>Loading QR Code...</p>
          </div>
        ) : error ? (
          <div style={{ margin: 'auto', display: 'flex', alignItems: 'center', gap: '10px', padding: '16px 24px', backgroundColor: '#fef2f2', border: '1px solid #fecaca', borderRadius: '6px', color: '#dc2626' }}>
            <AlertCircle size={20} /> <span>{error}</span>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '300px' }}>

            {/* Actual QR Image (Backend provides fully framed poster) */}
            <div style={{ 
               display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '32px'
            }}>
              {qrImage ? (
                <img src={qrImage} alt="Merchant QR Code" style={{ maxWidth: '100%', objectFit: 'contain' }} />
              ) : (
                <div style={{ width: '240px', height: '240px', backgroundColor: '#F9F9F9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ color: '#999', fontSize: '12px' }}>No QR Available</span>
                </div>
              )}
            </div>

            {/* Download Button */}
            <button
              onClick={handleDownload}
              style={{
                width: '100%', padding: '12px 0', backgroundColor: '#A01E35', border: 'none',
                borderRadius: '4px', color: 'white', fontSize: '14px', fontWeight: '600', 
                cursor: 'pointer', marginBottom: '32px', transition: 'opacity 0.2s'
              }}
              onMouseEnter={e => e.currentTarget.style.opacity = '0.9'}
              onMouseLeave={e => e.currentTarget.style.opacity = '1'}
            >
              Download QR Code
            </button>

            {/* Powered By UPI Logo */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <span style={{ fontSize: '10px', color: '#666', fontWeight: '600', letterSpacing: '1px', marginBottom: '4px' }}>POWERED BY</span>
              <img src="https://upload.wikimedia.org/wikipedia/commons/e/e1/UPI-Logo-vector.svg" alt="UPI" style={{ height: '18px', objectFit: 'contain' }} />
            </div>

          </div>
        )}
      </div>

    </div>
  );
};

export default QRDetails;
