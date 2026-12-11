import type { AuthClientConfig } from '@neware/auth-client'

function normalizeAppEnvironment(value: string): 'local' | 'test' | 'production' {
  if (value === 'local' || value === 'test' || value === 'production') return value
  throw new Error('VITE_APP_ENV 必须是 local、test 或 production')
}

export const runtimeConfig = Object.freeze({
  appEnv: normalizeAppEnvironment(import.meta.env.VITE_APP_ENV || 'local'),
  authServerUrl: import.meta.env.VITE_AUTH_SERVER_URL || 'http://192.168.11.59:44359',
  authPortalUrl: import.meta.env.VITE_AUTH_PORTAL_URL || 'http://localhost:8820',
  clientId: import.meta.env.VITE_OIDC_CLIENT_ID || 'passport-spa',
  scope:
    import.meta.env.VITE_OIDC_SCOPE || 'openid profile email offline_access AuthIdentity',
  redirectUri:
    import.meta.env.VITE_OIDC_REDIRECT_URI || `${window.location.origin}/auth/callback`,
  logoutRedirectUri:
    import.meta.env.VITE_OIDC_LOGOUT_REDIRECT_URI || `${window.location.origin}/`,
})

export const authClientConfig: AuthClientConfig = runtimeConfig
