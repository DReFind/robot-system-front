<script setup>
defineProps({
  role: {
    type: String,
    required: true
  }
})

const roleNames = { user: '用户端', seller: '商家端', admin: '管理员端' }
const roleIcons = { user: '⌂', seller: '▦', admin: '⚙' }
</script>

<template>
  <main class="role-dashboard">
    <div class="dashboard-topbar">
      <RouterLink class="dashboard-brand" to="/home"><span>R</span> ROBOT SHOP</RouterLink>
      <RouterLink class="dashboard-logout" to="/login">退出登录</RouterLink>
    </div>
    <section class="dashboard-content">
      <span class="dashboard-kicker">ROBOT SHOP · DEMO</span>
      <div class="dashboard-icon">{{ roleIcons[role] }}</div>
      <h1>欢迎进入{{ roleNames[role] }}</h1>
      <p>这里是{{ roleNames[role] }}的页面占位，后续可以逐步添加对应功能。</p>
      <RouterLink class="dashboard-home" to="/home">返回商城首页 <span>→</span></RouterLink>
    </section>
  </main>
</template>
