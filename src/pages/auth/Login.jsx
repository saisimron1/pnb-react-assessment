import React from 'react';
import { useAuth } from 'react-oidc-context';
import './Login.css';

const Login = () => {
  const auth = useAuth();

  const handleLogin = () => {
    auth.signinRedirect();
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
          <h2 className="login-title-new">Merchant Web Application Portal</h2>
          <p className="login-subtitle">Secure access powered by Punjab National Bank</p>
        </div>

        <div className="login-gateway">
          <button
            type="button"
            className="login-btn-new"
            onClick={handleLogin}
            disabled={auth.isLoading}
          >
            {auth.isLoading ? (
              <span className="btn-loading">
                <span className="spinner"></span> Redirecting...
              </span>
            ) : (
              "Log in with PNB"
            )}
          </button>

          <p className="gateway-note">
            You will be securely redirected to the PNB authentication portal.
          </p>
        </div>
      </div>

      <div className="page-footer-links">
        <a href="#">Terms and Conditions</a>
        <a href="#">Privacy Policy</a>
        <a href="#">CA Privacy Notice</a>
      </div>
    </div>
  );
};

export default Login;
