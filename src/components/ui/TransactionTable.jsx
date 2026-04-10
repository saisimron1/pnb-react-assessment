import React from 'react';
import './TransactionTable.css';

const TransactionTable = ({ transactions }) => {
  return (
    <div className="table-container">
      <table className="transaction-table">
        <thead>
          <tr>
            <th>Transaction ID</th>
            <th>Date & Time</th>
            <th>Type</th>
            <th>Amount</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((tx) => (
            <tr key={tx.id}>
              <td className="tx-id">{tx.id}</td>
              <td className="tx-date">{tx.date}</td>
              <td className="tx-type">{tx.type}</td>
              <td className="tx-amount">₹{tx.amount.toLocaleString()}</td>
              <td className="tx-status">
                <span className={`status-badge ${tx.status.toLowerCase()}`}>
                  {tx.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TransactionTable;
