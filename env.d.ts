/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_ENV?: 'local' | 'test' | 'production'
  readonly VITE_AUTH_SERVER_URL?: string
  readonly VITE_AUTH_PORTAL_URL?: string
  readonly VITE_OIDC_CLIENT_ID?: string
  readonly VITE_OIDC_SCOPE?: string
  readonly VITE_OIDC_REDIRECT_URI?: string
  readonly VITE_OIDC_LOGOUT_REDIRECT_URI?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
