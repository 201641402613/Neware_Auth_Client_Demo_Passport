import { createAuthClient } from '@neware/auth-client'

import { authClientConfig } from '@/config/runtime'

export const authClient = createAuthClient(authClientConfig)
