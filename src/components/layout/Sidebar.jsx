import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  Gauge, 
  FileText, 
  QrCode, 
  Globe, 
  HelpCircle,
  LogOut
} from 'lucide-react';
import { useAuth } from 'react-oidc-context';
import './Sidebar.css';

const Sidebar = ({ isOpen, onClose }) => {
  const auth = useAuth();
  
  const handleLogout = () => {
    auth.signoutRedirect();
  };

  const menuItems = [
    { name: 'Dashboard', path: '/', icon: <Gauge size={18} /> },
    { name: 'Transaction Reports', path: '/transactions', icon: <FileText size={18} /> },
    { name: 'QR Details', path: '/qr', icon: <QrCode size={18} /> },
    { name: 'Language Update', path: '/language', icon: <Globe size={18} /> },
    { name: 'Help & Support', path: '/support', icon: <HelpCircle size={18} /> },
  ];

  return (
    <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
      <div className="sidebar-logo-container">
        <div className="brand-logo-wrapper">
          <img src="/pnb logo.png" alt="PNB" className="sidebar-logo-img" />
        </div>
      </div>

      <nav className="sidebar-nav">
        <ul>
          {menuItems.map((item) => (
            <li key={item.name}>
              <NavLink 
                to={item.path} 
                className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
                onClick={onClose}
              >
                <span className="nav-icon">{item.icon}</span>
                <span className="nav-name">{item.name}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="sidebar-footer">
        <button className="logout-btn" onClick={handleLogout}>
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
