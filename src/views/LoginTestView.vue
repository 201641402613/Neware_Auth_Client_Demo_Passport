<script setup lang="ts">
import type {
  AuthSession,
  LoginController,
  LoginEvent,
} from "@neware/auth-client";
import { nextTick, onBeforeUnmount, onMounted, ref } from "vue";

import { authClient } from "@/auth-client";
import { TEST_SYSTEMS } from "@/config/test-systems";

const props = defineProps<{ forceLogin?: boolean }>();
const loginMountRef = ref<HTMLElement | null>(null);
const session = ref<AuthSession | null>(props.forceLogin ? null : authClient.getSession());
const errorMessage = ref("");
const checkingLogin = ref(true);
const otherSystems = TEST_SYSTEMS.filter((system) => system.clientId !== authClient.config.clientId);
let loginController: LoginController | null = null;
let disposed = false;

function handleLoginEvent(event: LoginEvent): void {
  if (event.type === "error") errorMessage.value = event.message;
}

async function mountLogin(): Promise<void> {
  if (session.value || !loginMountRef.value) return;

  errorMessage.value = "";
  try {
    const controller = await authClient.login({
      container: loginMountRef.value,
      iframeClassName: "auth-iframe",
      iframeTitle: "NEWARE 统一登录",
      onEvent: handleLoginEvent,
    });
    if (controller) {
      checkingLogin.value = false;
      if (disposed) controller.destroy();
      else loginController = controller;
    }
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : "登录模块加载失败";
  }
}

async function initialize(): Promise<void> {
  try {
    authClient.handleLogoutCallback();
    session.value = props.forceLogin ? null : authClient.getSession();
    if (session.value) return;

    await nextTick();
    if (!disposed) await mountLogin();
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : "登录初始化失败";
  }
}

function logout(): void {
  try {
    authClient.logout();
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : "退出登录失败";
  }
}

onMounted(initialize);
onBeforeUnmount(() => {
  disposed = true;
  loginController?.destroy();
});
</script>

<template>
  <main class="login-page">
    <h1 style="padding-left: 20px">Passport 测试系统</h1>

    <nav v-if="session" class="system-switch-links" aria-label="测试系统跳转">
      <a v-for="system in otherSystems" :key="system.clientId" :href="system.loginUrl">
        前往 {{ system.name }}
      </a>
    </nav>

    <section v-if="session" class="session-state" aria-live="polite">
      <strong>登录成功</strong>
      <button type="button" @click="logout">退出登录</button>
    </section>
    <section v-else class="login-position">
      <div ref="loginMountRef" class="login-mount"></div>
      <p v-if="errorMessage" class="auth-message" role="alert">
        {{ errorMessage }}
      </p>
      <p v-else-if="checkingLogin" role="status">正在检查登录状态…</p>
    </section>
  </main>
</template>
