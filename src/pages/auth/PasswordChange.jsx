import React, { useState } from 'react';
import { Eye, EyeOff, Lock, ShieldAlert } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import './PasswordChange.css';

const PasswordChange = () => {
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    // Logic for updating password
    alert('Password updated successfully!');
    navigate('/login');
  };

  return (
    <div className="login-wrapper">
      <div className="login-background-artwork">
        <div className="blurred-pnb-logo" style={{ backgroundImage: "url('/pnb logo.png')" }}></div>
      </div>

      <div className="login-container-new">
        <div className="login-header-new">
          <div className="pnb-logo-square-full">
            <img src="/pnb logo.png" alt="Punjab National Bank" />
          </div>
          <h2 className="login-title-new">Password Change Required</h2>
        </div>

        <form className="login-form-new" onSubmit={handleSubmit}>
          <div className="form-group-new">
            <label>Current Password</label>
            <div className="input-with-icon">
              <input 
                type={showCurrent ? "text" : "password"} 
                placeholder="Enter current password" 
                required
              />
              <button 
                type="button" 
                className="eye-toggle" 
                onClick={() => setShowCurrent(!showCurrent)}
                style={{ border: 'none', background: 'none' }}
              />
            </div>
          </div>

          <div className="form-group-new">
            <label>New Password</label>
            <div className="input-with-icon">
              <input 
                type={showNew ? "text" : "password"} 
                placeholder="Enter new password" 
                required
              />
              <button 
                type="button" 
                className="eye-toggle" 
                onClick={() => setShowNew(!showNew)}
                style={{ border: 'none', background: 'none' }}
              />
            </div>
          </div>

          <div className="form-group-new">
            <label>New Password</label>
            <div className="input-with-icon">
              <input 
                type={showConfirm ? "text" : "password"} 
                placeholder="Enter new password" 
                required
              />
              <button 
                type="button" 
                className="eye-toggle" 
                onClick={() => setShowConfirm(!showConfirm)}
                style={{ border: 'none', background: 'none' }}
              />
            </div>
          </div>

          <div className="password-requirements">
             <p>Password must contain: 8 characters, one uppercase, one special character.</p>
          </div>

          <button type="submit" className="login-btn-new">Update Password</button>
        </form>
      </div>

      <div className="page-footer-links">
        <a href="#">Terms and Conditions</a>
        <a href="#">Privacy Policy</a>
        <a href="#">CA Privacy Notice</a>
      </div>
    </div>
  );
};

export default PasswordChange;
