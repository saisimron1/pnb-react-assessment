import { createRoot } from 'react-dom/client'
import { AuthProvider } from 'react-oidc-context'
import { WebStorageStateStore } from 'oidc-client-ts'
import './index.css'
import App from './App.jsx'

const oidcConfig = {
  authority: "https://pnb-auth-stage.isupay.in/application/o/pnb/",
  client_id: "SaDG8kozoNOUC07Uv46et8",
  redirect_uri: "http://localhost:3000/redirected",
  post_logout_redirect_uri: "http://localhost:3000/",
  response_type: "code",
  scope: "openid profile email offline_access authorities privileges user_name created adminName bankCode goauthentik.io/api",
  // Use localStorage so userManager.getUser() in authService can read the same session
  userStore: new WebStorageStateStore({ store: window.localStorage }),
  onSigninCallback: () => {
    window.history.replaceState({}, document.title, window.location.pathname);
  },
};

createRoot(document.getElementById('root')).render(
  <AuthProvider {...oidcConfig}>
    <App />
  </AuthProvider>,
)
