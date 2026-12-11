import { createRouter, createWebHistory } from 'vue-router'

import AuthCallbackView from '@/views/AuthCallbackView.vue'
import AuthLoginView from '@/views/AuthLoginView.vue'
import LoginTestView from '@/views/LoginTestView.vue'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'login-test', component: LoginTestView },
    { path: '/auth/login', name: 'auth-login', component: AuthLoginView },
    { path: '/auth/callback', name: 'auth-callback', component: AuthCallbackView },
  ],
})
