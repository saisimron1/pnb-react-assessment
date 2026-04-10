import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, LogOut, Menu } from 'lucide-react';
import { useAuth } from 'react-oidc-context';
import { useVPA } from '../../context/VPAContext';
import './Header.css';

const Header = ({ title, onMenuToggle }) => {
  const auth = useAuth();
  const { selectedVpa } = useVPA();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    auth.signoutRedirect();
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((n) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  };

  const displayName = selectedVpa?.merchant_name || auth.user?.profile?.name || 'User';

  return (
    <header className="header">
      <div className="header-left mobile-menu-btn" style={{ display: 'flex', alignItems: 'center' }} onClick={onMenuToggle}>
        <Menu size={24} color="#666" style={{ cursor: 'pointer' }} />
      </div>

      <div className="header-right">
        {/* Profile Dropdown */}
        <div className="profile-wrapper" ref={dropdownRef}>
          <button 
            className="profile-clickable" 
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            title={displayName}
            style={{ 
              background: 'none', border: 'none', display: 'flex', 
              alignItems: 'center', gap: '12px', outline: 'none' 
            }}
          >
            <div className="avatar" style={{ 
              width: '36px', height: '36px', borderRadius: '50%', 
              backgroundColor: '#4AA3F0', color: 'white', 
              display: 'flex', alignItems: 'center', justifyContent: 'center', 
              fontSize: '14px', fontWeight: 'bold', flexShrink: 0 
            }}>
              {getInitials(displayName)}
            </div>
            <div className="profile-text" style={{ fontSize: '14px', fontWeight: '500', color: '#333' }}>
              <span className="profile-name">{displayName}</span>
            </div>
            <ChevronDown size={16} color="#666" style={{ marginLeft: '4px' }} />
          </button>

          {isDropdownOpen && (
            <div className="profile-dropdown">
              <div className="dropdown-header">
                <p className="user-email">{auth.user?.profile?.email || 'No Email'}</p>
              </div>
              <div className="dropdown-divider"></div>
              <button className="dropdown-item logout" onClick={handleLogout}>
                <LogOut size={16} />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
