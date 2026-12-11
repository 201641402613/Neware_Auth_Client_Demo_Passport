<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { OidcAuthorizationError } from '@neware/auth-client'

import { authClient } from '@/auth-client'

const router = useRouter()
const errorMessage = ref('')

onMounted(async () => {
  try {
    const session = await authClient.handleLoginCallback()
    if (session) await router.replace('/')
  } catch (error) {
    errorMessage.value = error instanceof OidcAuthorizationError && error.error === 'access_denied'
      ? '账号没有可用的企业，请联系管理员'
      : error instanceof Error ? error.message : '登录回调处理失败'
  }
})
</script>

<template>
  <main class="callback-page">
    <p v-if="errorMessage" class="auth-message" role="alert">{{ errorMessage }}</p>
  </main>
</template>
