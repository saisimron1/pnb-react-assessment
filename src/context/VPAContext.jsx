import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiService } from '../services/apiService';
import { userManager } from '../services/authService';

const VPAContext = createContext(null);

export const useVPA = () => {
  const context = useContext(VPAContext);
  if (!context) throw new Error('useVPA must be used within a VPAProvider');
  return context;
};

export const VPAProvider = ({ children }) => {
  const [vpaList, setVpaList] = useState([]);
  const [selectedVpa, setSelectedVpaState] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Exact reference implementation
  const fetchVpas = async (force = false) => {
    if (!force && vpaList.length > 0) return;
    setLoading(true);
    setError(null);
    try {
      const user = await userManager.getUser();
      const userName = user?.profile?.preferred_username || 'PNBADMIN';

      console.log('[VPAContext] Fetching VPAs for:', userName);
      const res = await apiService.fetchUserById({ user_name: userName });
      console.log('[VPAContext] API Response:', res.data);

      // Reference checks status === 0
      const { data: dataArr, status, message } = res.data || {};

      if (status === 0 && dataArr && Array.isArray(dataArr)) {
        const mappedVpas = dataArr.map((item) => ({
          ...item,
          terminal_id: item.terminal_id || item.serial_number,
        }));
        setVpaList(mappedVpas);
        if (mappedVpas.length > 0) {
          setSelectedVpaState(mappedVpas[0]);
          console.log('[VPAContext] VPA patched:', mappedVpas[0].vpa_id, '| Merchant:', mappedVpas[0].merchant_name);
        }
      } else {
        throw new Error(message || 'No VPAs found for this user');
      }
    } catch (err) {
      console.error('[VPAContext] Failed to fetch VPA list:', err);
      setError(err.message || 'Failed to load VPAs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVpas();
  }, []);

  const setSelectedVpa = (vpa) => setSelectedVpaState(vpa);

  return (
    <VPAContext.Provider value={{
      vpaList,
      selectedVpa,
      setSelectedVpa,
      vpaGlobalLoading: loading,
      error,
      refreshVpas: () => fetchVpas(true),
    }}>
      {children}
    </VPAContext.Provider>
  );
};
