import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      '@neware/auth-client': fileURLToPath(new URL('../Neware_Auth_Client/src/index.ts', import.meta.url)),
    },
  },
  test: {
    environment: 'node',
  },
})
