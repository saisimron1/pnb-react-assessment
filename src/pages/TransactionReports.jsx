import React, { useState, useEffect } from 'react';
import { FileDown, RefreshCw, AlertCircle, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { useVPA } from '../context/VPAContext';
import { apiService } from '../services/apiService';

const formatDate = (d) => {
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
};

const today = new Date();
const todayStr = formatDate(today);

const TransactionReports = () => {
  const { selectedVpa } = useVPA();

  const [reportMode, setReportMode] = useState('today'); // 'today' | 'monthly' | 'custom'
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [monthlyOption, setMonthlyOption] = useState('Last 3 month\'s Report'); // default from mock
  const [status, setStatus] = useState('idle'); // idle | loading | polling | done | error
  const [errorMsg, setErrorMsg] = useState('');
  const [transactions, setTransactions] = useState([]);

  // Pagination & Search
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');

  const pollStatus = async (queryId, attempts = 0) => {
    if (attempts > 30) {
      setStatus('error');
      setErrorMsg('Report generation timed out. Please try again.');
      return;
    }
    try {
      const res = await apiService.getReportStatus(queryId);
      const { status: s, data } = res.data || {};
      if (s === 'COMPLETED' || (data && Array.isArray(data))) {
        const finalData = data || [];
        setTransactions(finalData);
        setCurrentPage(1);
        setStatus('done');
      } else if (s === 'FAILED') {
        setStatus('error');
        setErrorMsg('Report generation failed. Please try again.');
      } else {
        setTimeout(() => pollStatus(queryId, attempts + 1), 3000);
      }
    } catch (err) {
      console.error('[TransactionReports] Polling error:', err);
      setTimeout(() => pollStatus(queryId, attempts + 1), 5000);
    }
  };

  const handleFetchReport = async (modeToUse = reportMode) => {
    if (!selectedVpa?.vpa_id) {
      setErrorMsg('Please select a VPA from the dashboard first.');
      setStatus('error');
      return;
    }

    if (modeToUse === 'custom' && (!startDate || !endDate)) {
      // Don't auto-fetch if dates aren't selected yet
      return;
    }

    setStatus('loading');
    setErrorMsg('');
    setTransactions([]);

    try {
      let start = '';
      let end = '';
      let mode = 'both'; // Use 'both' to encourage immediate data return if possible

      if (modeToUse === 'today') {
        start = todayStr;
        end = todayStr;
      } else if (modeToUse === 'monthly') {
        const dateNow = new Date();
        // Default to 3 months as requested for "Last Month" option
        let monthsToSubtract = 3;
        if (monthlyOption.includes('6')) monthsToSubtract = 6;
        else if (monthlyOption.includes('12')) monthsToSubtract = 12;

        const startOfRange = new Date(dateNow.getFullYear(), dateNow.getMonth() - monthsToSubtract, 1);
        const endOfRange = new Date(dateNow.getFullYear(), dateNow.getMonth(), 0); // Last day of previous month
        
        start = formatDate(startOfRange);
        end = formatDate(endOfRange);
      } else if (modeToUse === 'custom') {
        // Correct parsing for YYYY-MM-DD input
        const [y, m, d] = startDate.split('-').map(Number);
        const [ey, em, ed] = endDate.split('-').map(Number);
        start = formatDate(new Date(y, m - 1, d));
        end = formatDate(new Date(ey, em - 1, ed));
      }

      console.log(`[TransactionReports] Fetching ${modeToUse} report:`, { start, end, mode });

      const res = await apiService.submitReportQuery({
        startDate: start,
        endDate: end,
        vpa_id: selectedVpa.vpa_id.trim(),
        mode,
      });

      const { query_id, queryId, data, status: s } = res.data || {};
      const activeQueryId = query_id || queryId;

      if (data && Array.isArray(data)) {
        setTransactions(data);
        setCurrentPage(1);
        setStatus('done');
      } else if (activeQueryId) {
        setStatus('polling');
        setTimeout(() => pollStatus(activeQueryId), 2000);
      } else {
        setStatus('error');
        console.error('Server response:', res.data);
        setErrorMsg(res.data?.message || `Unexpected server formatting: ${JSON.stringify(res.data)}`);
      }
    } catch (err) {
      setStatus('error');
      setErrorMsg(err.message || 'Failed to submit report query.');
    }
  };

  // Auto-fetch ONLY when mode is 'today' or VPA changes while on 'today'
  useEffect(() => {
    if (reportMode === 'today') {
      handleFetchReport('today');
    }
  }, [reportMode, selectedVpa]);

  const handleDownload = (dataToDownload = transactions) => {
    if (!dataToDownload || dataToDownload.length === 0) return;

    const headers = ['S. No.', 'Transaction ID', 'RRN Number', 'Amount', 'Date', 'Status'];
    const csvContent = [
      headers.join(','),
      ...dataToDownload.map((tx, i) => [
        i + 1,
        tx.txn_id || tx.transaction_id || tx.id || '',
        tx.rrn || tx.rrn_number || '',
        tx.amount || 0,
        tx.txn_date || tx.date || tx.created_at || '',
        tx.status || tx.txn_status || ''
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `transactions_report_${new Date().getTime()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Filter transactions by search term
  const filteredTransactions = transactions.filter(tx => {
    if (!searchTerm) return true;
    const searchLower = searchTerm.toLowerCase();
    const txnId = (tx.txn_id || tx.transaction_id || tx.id || '').toLowerCase();
    const rrn = (tx.rrn || tx.rrn_number || '').toLowerCase();
    return txnId.includes(searchLower) || rrn.includes(searchLower);
  });

  const currentTransactions = filteredTransactions.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage);

  const getStatusStyle = (txnStatus) => {
    const s = (txnStatus || '').toUpperCase();
    if (s === 'SUCCESS' || s === 'COMPLETED' || s === 'RECEIVED') return { color: '#4ADE80', backgroundColor: '#F0FDF4', border: 'none' };
    if (s === 'FAILED' || s === 'FAILURE') return { color: '#EF4444', backgroundColor: '#FEF2F2', border: 'none' };
    return { color: '#F59E0B', backgroundColor: '#FFFBEB', border: 'none' };
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100%', backgroundColor: '#f8f9fa', padding: '32px' }}>

      <h1 style={{ margin: '0 0 24px 0', fontSize: '20px', fontWeight: '700', color: '#1A1A1A' }}>
        Transaction Reports
      </h1>

      {/* ── Filter Card ─────────────────────────────────────── */}
      <div style={{ backgroundColor: 'white', padding: '24px 32px', borderRadius: '8px', marginBottom: '24px', border: '1px solid #EAEAEA' }}>
        <p style={{ margin: '0 0 16px 0', fontSize: '14px', color: '#666', fontWeight: '500' }}>
          Select a Report Filter
        </p>

        <div style={{ display: 'flex', alignItems: 'center', gap: '32px', flexWrap: 'wrap' }}>

          {/* Radio Buttons */}
          <div style={{ display: 'flex', gap: '24px' }}>
            {[{ val: 'today', label: 'Today' }, { val: 'monthly', label: 'Monthly' }, { val: 'custom', label: 'Custom Range' }].map(({ val, label }) => (
              <label key={val} style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '14px', color: '#333' }}>
                <div style={{
                  width: '16px', height: '16px', borderRadius: '50%', border: reportMode === val ? '5px solid #A01E35' : '1px solid #CCC',
                  backgroundColor: 'white', display: 'inline-block', boxSizing: 'border-box', transition: 'all 0.2s'
                }} />
                <input
                  type="radio"
                  name="reportMode"
                  value={val}
                  checked={reportMode === val}
                  onChange={(e) => setReportMode(e.target.value)}
                  style={{ display: 'none' }}
                />
                {label}
              </label>
            ))}
          </div>

          {/* Custom Date Pickers & Fetch Button */}
          {reportMode === 'custom' && (
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '16px' }}>
              <input
                type="date"
                value={startDate}
                onChange={e => setStartDate(e.target.value)}
                style={{ padding: '8px 12px', border: '1px solid #E6E6E6', borderRadius: '4px', fontSize: '14px', color: '#333', outline: 'none' }}
              />
              <span style={{ paddingBottom: '8px', color: '#666' }}>to</span>
              <input
                type="date"
                value={endDate}
                onChange={e => setEndDate(e.target.value)}
                style={{ padding: '8px 12px', border: '1px solid #E6E6E6', borderRadius: '4px', fontSize: '14px', color: '#333', outline: 'none' }}
              />
              <button
                onClick={() => handleFetchReport('custom')}
                disabled={!startDate || !endDate || status === 'loading' || status === 'polling'}
                style={{
                  padding: '8px 24px', backgroundColor: '#A01E35', border: 'none',
                  borderRadius: '4px', color: 'white', fontSize: '14px', fontWeight: '500', cursor: 'pointer',
                  opacity: (!startDate || !endDate || status === 'loading' || status === 'polling') ? 0.6 : 1
                }}
              >
                Fetch
              </button>
            </div>
          )}

        </div>

        {/* Monthly Dropdown Container (Renders on a new line when monthly is selected) */}
        {reportMode === 'monthly' && (
          <div style={{ marginTop: '24px' }}>
            <p style={{ margin: '0 0 8px 0', fontSize: '12px', color: '#666', fontWeight: '500' }}>
              Monthly
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <select 
                value={monthlyOption}
                onChange={(e) => setMonthlyOption(e.target.value)}
                style={{
                  width: '240px', padding: '10px 16px', border: '1px solid #E6E6E6', borderRadius: '4px',
                  fontSize: '14px', color: '#333', outline: 'none', backgroundColor: 'white', cursor: 'pointer'
                }}
              >
                <option value="Last Month's Report">Last Month's Report</option>
                <option value="Last 3 month's Report">Last 3 month's Report</option>
                <option value="Last 6 month's Report">Last 6 month's Report</option>
                <option value="Last 12 month's Report">Last 12 month's Report</option>
              </select>
              <button
                onClick={() => handleFetchReport('monthly')}
                disabled={status === 'loading' || status === 'polling'}
                style={{
                  padding: '10px 24px', backgroundColor: '#A01E35', border: 'none',
                  borderRadius: '4px', color: 'white', fontSize: '14px', fontWeight: '500', cursor: 'pointer',
                  opacity: (status === 'loading' || status === 'polling') ? 0.6 : 1
                }}
              >
                Submit
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── Table Card ─────────────────────────────────────────── */}
      <div style={{ backgroundColor: 'white', borderRadius: '8px', border: '1px solid #EAEAEA', flex: 1 }}>

        {/* Search & Download Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', padding: '20px 24px' }}>

          <div style={{
            display: 'flex', alignItems: 'center', border: '1px solid #E6E6E6',
            borderRadius: '6px', padding: '8px 16px', width: '300px'
          }}>
            <Search size={16} color="#999" style={{ marginRight: '8px' }} />
            <input
              type="text"
              placeholder="Search here..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ border: 'none', outline: 'none', width: '100%', fontSize: '14px', color: '#333' }}
            />
          </div>

          <button
            onClick={handleDownload}
            style={{
              display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 24px',
              backgroundColor: '#A01E35', border: 'none', borderRadius: '6px',
              fontSize: '14px', fontWeight: '500', color: 'white', cursor: 'pointer'
            }}
          >
            <FileDown size={16} /> Download
          </button>
        </div>

        {/* Content Area */}
        {status === 'error' && (
          <div style={{ margin: '0 24px 24px', display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 16px', backgroundColor: '#fef2f2', border: '1px solid #fecaca', borderRadius: '6px', color: '#dc2626', fontSize: '14px' }}>
            <AlertCircle size={16} /> <span>{errorMsg}</span>
          </div>
        )}

        {status === 'polling' && (
          <div style={{ padding: '64px', textAlign: 'center', color: '#666', fontSize: '14px' }}>
            <RefreshCw size={28} style={{ marginBottom: '16px', color: '#A01E35', animation: 'spin 1s linear infinite' }} />
            <p>Fetching transaction data... please wait.</p>
          </div>
        )}

        {status === 'done' && (
          <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px', minWidth: '800px' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #EAEAEA' }}>
                    {['S. No.', 'Transaction ID', 'RRN Number', 'Amount', 'Date', 'Status'].map(col => (
                      <th key={col} style={{ padding: '16px 24px', color: '#666', fontWeight: '600', whiteSpace: 'nowrap' }}>
                        {col} <span style={{ color: '#CCC', fontSize: '10px', marginLeft: '4px' }}>↕</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {currentTransactions.length > 0 ? currentTransactions.map((tx, idx) => (
                    <tr key={idx} style={{ borderBottom: '1px solid #F5F5F5' }}>
                      <td style={{ padding: '16px 24px', color: '#333' }}>{idx + 1 + (currentPage - 1) * itemsPerPage}</td>
                      <td style={{ padding: '16px 24px', color: '#333' }}>{tx.txn_id || tx.transaction_id || tx.id || '—'}</td>
                      <td style={{ padding: '16px 24px', color: '#333' }}>{tx.rrn || tx.rrn_number || '—'}</td>
                      <td style={{ padding: '16px 24px', color: '#333' }}>{tx.amount != null ? Number(tx.amount).toLocaleString('en-IN') : '—'}</td>
                      <td style={{ padding: '16px 24px', color: '#333' }}>{tx.txn_date || tx.date || tx.created_at || '—'}</td>
                      <td style={{ padding: '16px 24px' }}>
                        <span style={{ padding: '4px 12px', borderRadius: '4px', fontSize: '12px', fontWeight: '600', ...getStatusStyle(tx.status || tx.txn_status) }}>
                          {tx.status || tx.txn_status || 'Received'}
                        </span>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan="6" style={{ padding: '48px', textAlign: 'center', color: '#999' }}>No transactions found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 24px', borderTop: '1px solid #EAEAEA', color: '#666', fontSize: '13px' }}>

              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <span>Row per page
                  <select
                    value={itemsPerPage}
                    onChange={e => { setItemsPerPage(Number(e.target.value)); setCurrentPage(1); }}
                    style={{ marginLeft: '8px', padding: '4px 8px', border: '1px solid #E6E6E6', borderRadius: '4px', outline: 'none' }}
                  >
                    {[10, 20, 50].map(n => <option key={n} value={n}>{n}</option>)}
                  </select>
                </span>
                <span>Go to
                  <input
                    type="number"
                    min="1" max={totalPages || 1}
                    value={currentPage}
                    onChange={e => {
                      const val = Number(e.target.value);
                      if (val >= 1 && val <= totalPages) setCurrentPage(val);
                    }}
                    style={{ marginLeft: '8px', width: '40px', padding: '4px 8px', border: '1px solid #E6E6E6', borderRadius: '4px', outline: 'none', textAlign: 'center' }}
                  />
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '32px', height: '32px', border: '1px solid #E6E6E6', borderRadius: '4px', backgroundColor: 'white', color: currentPage === 1 ? '#ccc' : '#333', cursor: currentPage === 1 ? 'not-allowed' : 'pointer' }}
                >
                  <ChevronLeft size={16} />
                </button>

                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  // Simplistic pagination logic to just show nearby pages
                  let pageNum = i + 1;
                  if (totalPages > 5 && currentPage > 3) {
                    pageNum = currentPage - 2 + i;
                    if (pageNum > totalPages) pageNum = totalPages - (4 - i);
                  }

                  return (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      style={{
                        width: '32px', height: '32px', border: pageNum === currentPage ? '1px solid #A01E35' : '1px solid transparent',
                        borderRadius: '4px', backgroundColor: 'transparent', color: pageNum === currentPage ? '#A01E35' : '#333',
                        fontWeight: pageNum === currentPage ? '600' : '400', cursor: 'pointer'
                      }}
                    >
                      {pageNum}
                    </button>
                  );
                })}

                {totalPages > 5 && currentPage < totalPages - 2 && <span style={{ color: '#999' }}>...</span>}
                {totalPages > 5 && currentPage < totalPages - 2 && (
                  <button onClick={() => setCurrentPage(totalPages)} style={{ width: '32px', height: '32px', border: '1px solid transparent', backgroundColor: 'transparent', color: '#333', cursor: 'pointer' }}>
                    {totalPages}
                  </button>
                )}

                <button
                  disabled={currentPage === totalPages || totalPages === 0}
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '32px', height: '32px', border: '1px solid #E6E6E6', borderRadius: '4px', backgroundColor: 'white', color: currentPage === totalPages || totalPages === 0 ? '#ccc' : '#333', cursor: currentPage === totalPages || totalPages === 0 ? 'not-allowed' : 'pointer' }}
                >
                  <ChevronRight size={16} />
                </button>
              </div>

            </div>
          </div>
        )}

      </div>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        th span { cursor: pointer; }
        input[type=number]::-webkit-inner-spin-button, 
        input[type=number]::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }
      `}</style>
    </div>
  );
};

export default TransactionReports;
