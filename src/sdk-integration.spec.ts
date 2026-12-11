import { createAuthClient } from '@neware/auth-client'
import { describe, expect, it } from 'vitest'

function createMemoryStorage(): Storage {
  const entries = new Map<string, string>()
  return {
    get length() {
      return entries.size
    },
    clear: () => entries.clear(),
    getItem: (key) => entries.get(key) ?? null,
    key: (index) => [...entries.keys()][index] ?? null,
    removeItem: (key) => {
      entries.delete(key)
    },
    setItem: (key, value) => {
      entries.set(key, value)
    },
  }
}

describe('@neware/auth-client local source integration', () => {
  it('uses the local SDK with authorization and corporation switching APIs', () => {
    const client = createAuthClient({
      authServerUrl: 'http://192.168.11.59:44359',
      authPortalUrl: 'http://localhost:8820',
      clientId: 'passport-spa',
      redirectUri: 'http://localhost:5175/auth/callback',
      logoutRedirectUri: 'http://localhost:5175/',
      storage: createMemoryStorage(),
      fetcher: () => Promise.reject(new Error('not used')),
    })

    expect(client.config.clientId).toBe('passport-spa')
    expect(client.getSession()).toBeNull()
    expect(client.getAccessToken()).toBeNull()
    expect(typeof client.authorize).toBe('function')
    expect(typeof client.switchCorp).toBe('function')
    expect(typeof client.login).toBe('function')
    expect(typeof client.handleLoginCallback).toBe('function')
  })

  it('returns from top-level authorization through the registered Demo callback', async () => {
    let verifier = ''
    const client = createAuthClient({
      authServerUrl: 'http://192.168.11.59:44359',
      authPortalUrl: 'http://localhost:8820',
      clientId: 'passport-spa',
      redirectUri: 'http://localhost:5175/auth/callback',
      logoutRedirectUri: 'http://localhost:5175/',
      storage: createMemoryStorage(),
      fetcher: async (input, init) => {
        expect(String(input)).toBe('http://192.168.11.59:44359/connect/token')
        const body = init?.body as URLSearchParams
        expect(body.get('client_id')).toBe('passport-spa')
        expect(body.get('code')).toBe('demo-code')
        expect(body.get('redirect_uri')).toBe('http://localhost:5175/auth/callback')
        verifier = body.get('code_verifier') || ''
        return new Response(JSON.stringify({
          access_token: 'demo-access-token', token_type: 'Bearer', expires_in: 3600,
        }))
      },
    })
    const authorizeUrl = new URL(await client.authorize({ navigate: () => {} }))
    expect(authorizeUrl.origin).toBe('http://192.168.11.59:44359')
    expect(authorizeUrl.pathname).toBe('/connect/authorize')
    expect(authorizeUrl.searchParams.get('client_id')).toBe('passport-spa')
    expect(authorizeUrl.searchParams.get('redirect_uri')).toBe('http://localhost:5175/auth/callback')
    expect(authorizeUrl.searchParams.get('code_challenge_method')).toBe('S256')
    expect(authorizeUrl.searchParams.has('required_tenant')).toBe(false)
    const callbackUrl = new URL('http://localhost:5175/auth/callback')
    callbackUrl.search = new URLSearchParams({
      code: 'demo-code', state: authorizeUrl.searchParams.get('state') || '',
    }).toString()
    await client.handleCallback({ callbackUrl: callbackUrl.toString(), loadUser: false })
    expect(verifier.length).toBeGreaterThanOrEqual(43)
    expect(client.getAccessToken()).toBe('demo-access-token')

    // Entering from another system must create a new transaction despite an existing session.
    const nextAuthorizeUrl = new URL(await client.authorize({ navigate: () => {} }))
    expect(nextAuthorizeUrl.searchParams.get('client_id')).toBe('passport-spa')
    expect(nextAuthorizeUrl.searchParams.get('state')).not.toBe(authorizeUrl.searchParams.get('state'))
    expect(nextAuthorizeUrl.searchParams.get('code_challenge')).not.toBe(
      authorizeUrl.searchParams.get('code_challenge'),
    )
  })
})
