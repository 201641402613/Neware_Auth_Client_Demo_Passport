# NEWARE Passport Auth Client Demo

本地测试 SPA，client_id 为 `passport-spa`，开发端口为 `5175`。登录页沿用已有 Demo 的界面，登录成功后可跳往其他测试系统。

启动：在本目录运行 `pnpm dev`，打开 `http://localhost:5175`。类型检查：`pnpm typecheck`；集成测试：`pnpm test`。

## 业务接入方式

创建本系统 SDK 实例后，业务登录页提供一个有尺寸的容器，回调页负责成功后的业务初始化：

```ts
// 登录页 DOM 就绪后调用；组件卸载时 controller?.destroy()。
const controller = await authClient.login({
  container: loginContainer,
  iframeClassName: 'auth-iframe',
})
// controller 为 null 时表示已发起导航，不要再触发登录。
```

```ts
// /auth/callback
const session = await authClient.handleLoginCallback()
if (!session) return // SDK 正在跳转回登录页或继续授权。
// 初始化本系统用户、菜单、权限，然后进入业务首页。
await router.replace('/')
```

登录页与回调页使用不同路径；SDK 自动记录当前登录页 URL，无需新增登录页地址配置。无需业务复制 `login-flow.ts`、传入 prompt、判断授权错误码或实现重试。完整 Vue 生命周期及退出示例见相邻 SDK 的 README。新 API 当前仅在本地源码中验证，本次未打包、未发布。

## 三系统跳转测试

| 项目 | client_id | 本地地址 | 授权回调 |
|---|---|---|---|
| Neware_Auth_Client_Demo | bi-spa | http://localhost:5173 | http://localhost:5173/auth/callback |
| Neware_Auth_Client_Demo_AuthIdentity | authidentity-web | http://localhost:5174 | http://localhost:5174/auth/callback |
| Neware_Auth_Client_Demo_Passport | passport-spa | http://localhost:5175 | http://localhost:5175/auth/callback |

三个项目均连接 `http://192.168.11.59:44359` 与 Portal `http://localhost:8820`，使用同一个认证中心 Cookie，各自保存自己的授权事务和 token。

在三个项目目录各运行 `pnpm dev`，Portal 也需运行 `pnpm dev`。首次直接打开任意首页时先检查认证中心会话；未登录时才显示原来的嵌入登录页。登录成功后，页面显示“前往 BI / AuthIdentity / Passport”的其他系统入口。

跨系统入口跳到目标系统 `/auth/login`，该页同样只调用目标 SDK 的 `login({ container })`。即使目标已有旧的本地 session，SDK 也会重新授权以检查最新的认证中心会话；源系统不会把 token、授权码或 verifier 传给目标。最后通过目标自己的 `/auth/callback` 换取属于目标 client_id 的 token。新标签页直接打开目标首页且没有本地会话时，也执行相同检查。

后端需逐客户端登记表中的授权回调；退出回跳分别为各自 Origin 加 `/`；CORS 包含 `http://localhost:5173`、`http://localhost:5174`、`http://localhost:5175` 和 `http://localhost:8820`。仅有 client_id 不代表允许这些新地址。

`authidentity-web`、`passport-spa` 必须允许公开 SPA 客户端的授权码 + PKCE 流程、请求的 scope（含 offline_access），并按需允许刷新令牌。截图未提供客户端类型；若 `authidentity-web` 当前是需要 secret 的机密客户端，请后端调整为合适的测试注册或提供公开测试客户端，不能把 secret 放进 SPA。

Portal 本地覆盖配置已增加 5174/5175 的 iframe 父源白名单；若 Portal 已在运行，重启后生效。

租户要求由后端 `OAuth2:RequireTenantClients` 决定。验证三个系统都继承企业时，三个 client_id 均需登记；验证“无租户 A → 需租户 B/C”时，可让 authidentity-web 不要求租户、bi-spa 和 passport-spa 要求租户。前端不会按名称推断租户策略。

验收场景：

- 同一浏览器没有认证中心会话时，分别打开 A/B 首页，检查两者均在一次检查后显示自己的嵌入登录表单。
- A 登录后新开标签页直接打开 B 首页，检查 B 是否免密取得自己的 Token；需要交互时，由认证中心处理企业选择等步骤。
- 显式进入 B `/auth/login`，检查旧的 B 本地会话不会绕过认证中心检查。
- 统一退出后，检查退出回跳停留在本系统嵌入登录表单，不自动再次登录。
- 确认无 Cookie 时实际返回带正确 state 的 `login_required`；交互错误只自动重试一次，拒绝授权和错误 state 停留报错。

前端类型检查和单元测试已覆盖上述编排分支；当前目录没有 AuthIdentity 后端源码，真实错误码、Cookie、302、企业资格和跨系统免密仍需浏览器联调。三个首页的已有本地会话不会因其他系统退出或切换而自动清空；跨系统入口会重新检查 IdP 会话，不把本地“登录成功”文案当作实时 SSO 状态。

新增项目依赖本地 SDK `link:../Neware_Auth_Client`，并通过 Vite/TypeScript/Vitest alias 使用其源码；不需要发布或打包 SDK。两个新项目仅准备了本地 development 配置。
