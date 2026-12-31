
<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'

import { getCartItems } from '../api/index.js'
// 购物车商品数量
const cartCount = ref(0)

// 查询购物车数量
async function loadCartCount() {
  try {
    const list = await getCartItems()

    // 统计购物车中所有商品的数量
    cartCount.value = list.reduce((sum, item) => {
      return sum + Number(item.quantity || 0)
    }, 0)
  } catch (error) {
    console.error('获取购物车数量失败：', error)
  }
}

// 监听加入购物车事件
function handleCartUpdate() {
  loadCartCount()
}

onMounted(() => {
  loadCartCount()
  window.addEventListener('cart-updated', handleCartUpdate)
})

onUnmounted(() => {
  window.removeEventListener('cart-updated', handleCartUpdate)
})
const searchKeyword = ref('')

// 搜索商品
function handleSearch() {
  const keyword = searchKeyword.value.trim()

  if (!keyword) {
    return
  }

  router.push({
    name: 'ProductSearch',
    query: { keyword }
  })
}


const roleText = computed(() => {
  const roleMap = {
    USER: '普通用户',
    SALES: '销售人员',
    ADMIN: '管理员',
    MERCHANT: '商家'
  }

  return roleMap[userInfo.value?.role]
    || userInfo.value?.roleName
    || '普通用户'
})
const router = useRouter()

const userInfo = ref(null)
const showUserMenu = ref(false)

// 头像文字
const avatarText = computed(() => {
  return userInfo.value?.name?.charAt(0)
    || userInfo.value?.account?.charAt(0)
    || 'U'
})

// 读取登录信息
function loadUserInfo() {
  const savedUserInfo = sessionStorage.getItem('userInfo')

  try {
    userInfo.value = savedUserInfo
      ? JSON.parse(savedUserInfo)
      : null
  } catch {
    userInfo.value = null
  }
}

// 点击页面其他位置关闭菜单
function handleClickOutside(event) {
  if (!event.target.closest('.user-area')) {
    showUserMenu.value = false
  }
}

onMounted(() => {
  loadUserInfo()
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})

// 退出登录
function logout() {
  sessionStorage.removeItem('token')
  sessionStorage.removeItem('userInfo')

  userInfo.value = null
  showUserMenu.value = false

  router.push('/login')
}

// 个人中心
function goToProfile() {
  showUserMenu.value = false
  router.push('/user/profile')
}
</script>

<template>
  <header class="navbar">
    <div class="nav-container">

      <!-- Logo -->
      <div class="logo">
        <div class="logo-icon">🤖</div>

        <div class="logo-text">
          <strong>机器人产品销售平台</strong>
          <span>ROBOT SHOP</span>
        </div>
      </div>

      <!-- 导航 -->
      <nav class="nav-menu">
        <RouterLink to="/UserHome">首页</RouterLink>
        <a href="#products">机器人产品</a>
        <a href="#">产品分类</a>
        <a href="#">关于我们</a>
        <a href="#">联系我们</a>
      </nav>

      <!-- 用户操作 -->
      <div class="nav-actions">

        <div class="search-box">
  <span class="search-icon">⌕</span>

        <input
          v-model="searchKeyword"
          type="text"
          placeholder="搜索机器人"
          @keyup.enter="handleSearch"
        />

        <button
          class="search-submit"
          @click="handleSearch"
          aria-label="搜索商品"
        >
          搜索
        </button>
      </div>

        <!-- <button class="cart-btn" aria-label="购物车" @click="router.push('/cart')">
          <span>🛒</span>
          <i>{{ cartCount }}</i>
        </button> -->
<RouterLink
  to="/cart"
  class="cart-btn"
  aria-label="购物车"
>
  <span>🛒</span>
  <i>{{ cartCount }}</i>
</RouterLink>
        <!-- 未登录 -->
        <RouterLink
          v-if="!userInfo"
          class="login-btn"
          to="/login"
        >
          登录 / 注册
        </RouterLink>

        <!-- 已登录 -->
        <div v-else class="user-area">

          <button
            class="avatar-btn"
            @click.stop="showUserMenu = !showUserMenu"
            aria-label="打开个人菜单"
          >
            {{ avatarText }}
            <span class="online-dot"></span>
          </button>

          <!-- 用户信息菜单 -->
          <Transition name="dropdown">
            <div v-if="showUserMenu" class="user-menu">

              <div class="user-header">
                <div class="avatar-large">
                  {{ avatarText }}
                </div>

                <div class="user-basic">
                  <strong>{{ userInfo.name || '用户' }}</strong>
                  <span>{{ roleText }}</span>
                </div>

                <span class="status-tag">已登录</span>
              </div>

              <div class="user-account">
                <span>账号</span>
                <strong>{{ userInfo.account || '暂无' }}</strong>
              </div>

              <div class="menu-divider"></div>

              <button class="menu-item" @click="goToProfile">
                <span class="menu-icon">👤</span>
                <span>个人中心</span>
                <span class="menu-arrow">›</span>
              </button>

              <button class="menu-item logout-item" @click="logout">
                <span class="menu-icon">↪</span>
                <span>退出登录</span>
                <span class="menu-arrow">›</span>
              </button>

            </div>
          </Transition>
        </div>

      </div>
    </div>
  </header>
</template>

<style scoped>

.navbar {
  position: sticky;
  top: 0;
  z-index: 100;
  width: 100%;
  height: 76px;
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(16px);
  border-bottom: 1px solid #edf1f7;
  box-shadow: 0 3px 18px rgba(30, 55, 90, 0.04);
}

.nav-container {
  max-width: 1280px;
  height: 100%;
  margin: 0 auto;
  padding: 0 28px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 25px;
}

/* Logo */
.logo {
  display: flex;
  align-items: center;
  gap: 11px;
  flex-shrink: 0;
}

.logo-icon {
  width: 43px;
  height: 43px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 13px;
  background: linear-gradient(135deg, #2563eb, #60a5fa);
  box-shadow: 0 5px 13px rgba(37, 99, 235, 0.2);
  font-size: 23px;
}

.logo-text {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.logo-text strong {
  color: #17243b;
  font-size: 16px;
  font-weight: 700;
}

.logo-text span {
  color: #94a3b8;
  font-size: 10px;
  letter-spacing: 2px;
}

/* 导航 */
.nav-menu {
  display: flex;
  align-items: center;
  gap: 28px;
}

.nav-menu a {
  position: relative;
  padding: 8px 0;
  color: #64748b;
  font-size: 14px;
  font-weight: 500;
  text-decoration: none;
  transition: color 0.2s;
}

.nav-menu a:hover,
.nav-menu a.router-link-active {
  color: #2563eb;
}

.nav-menu a::after {
  content: "";
  position: absolute;
  left: 50%;
  bottom: 0;
  width: 0;
  height: 2px;
  border-radius: 5px;
  background: #2563eb;
  transform: translateX(-50%);
  transition: width 0.2s;
}

.nav-menu a:hover::after,
.nav-menu a.router-link-active::after {
  width: 20px;
}

/* 右侧操作区域 */
.nav-actions {
  display: flex;
  align-items: center;
  gap: 18px;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 220px;
  height: 42px;
  padding: 0 15px;
  border: 1px solid #e8edf5;
  border-radius: 24px;
  background: #f8fafc;
  transition: all 0.25s;
  box-sizing: border-box;
}

.search-box:focus-within {
  border-color: #93c5fd;
  background: white;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.07);
}

.search-icon {
  color: #94a3b8;
  font-size: 23px;
  flex-shrink: 0;
}

.search-box input {
  width: 100%;
  min-width: 0;
  border: none;
  outline: none;
  background: transparent;
  color: #334155;
  font-size: 13px;
}
.cart-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  position: relative;
  z-index: 10;
  cursor: pointer;
  pointer-events: auto;
  text-decoration: none;
}

.cart-btn:hover {
  background: #eff6ff;
  transform: translateY(-2px);
}

.cart-btn i {
  position: absolute;
  top: -3px;
  right: -5px;
  min-width: 17px;
  height: 17px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid white;
  border-radius: 12px;
  background: #2563eb;
  color: white;
  font-size: 9px;
  font-style: normal;
}

/* 登录按钮 */
.login-btn {
  padding: 10px 22px;
  border-radius: 22px;
  background: linear-gradient(135deg, #2563eb, #3b82f6);
  box-shadow: 0 4px 10px rgba(37, 99, 235, 0.18);
  color: white;
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
  transition: all 0.2s;
}

.login-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 7px 15px rgba(37, 99, 235, 0.25);
}

/* 用户头像 */
.user-area {
  position: relative;
}

.avatar-btn,
.avatar-large {
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: linear-gradient(135deg, #2563eb, #60a5fa);
  color: white;
  font-weight: 700;
}

.avatar-btn {
  position: relative;
  width: 43px;
  height: 43px;
  border: 3px solid white;
  outline: 1px solid #dbeafe;
  cursor: pointer;
  font-size: 17px;
  transition: all 0.2s;
}

.avatar-btn:hover {
  transform: scale(1.07);
  box-shadow: 0 5px 15px rgba(37, 99, 235, 0.25);
}

.online-dot {
  position: absolute;
  right: -1px;
  bottom: -1px;
  width: 11px;
  height: 11px;
  border: 2px solid white;
  border-radius: 50%;
  background: #22c55e;
}

/* 下拉菜单 */
.user-menu {
  position: absolute;
  top: 57px;
  right: 0;
  width: 285px;
  padding: 17px;
  border: 1px solid #e9eef6;
  border-radius: 17px;
  background: white;
  box-shadow: 0 15px 45px rgba(30, 55, 90, 0.14);
}

.user-header {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 4px 2px 16px;
}

.avatar-large {
  width: 49px;
  height: 49px;
  flex-shrink: 0;
  border: 3px solid #eff6ff;
  font-size: 21px;
}

.user-basic {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}

.user-basic strong {
  color: #17243b;
  font-size: 15px;
}

.user-basic span {
  color: #94a3b8;
  font-size: 11px;
}

.status-tag {
  padding: 4px 7px;
  border-radius: 10px;
  background: #ecfdf5;
  color: #16a34a;
  font-size: 10px;
  white-space: nowrap;
}

.user-account {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px;
  border-radius: 9px;
  background: #f8fafc;
  font-size: 12px;
}

.user-account span {
  color: #94a3b8;
}

.user-account strong {
  color: #475569;
}

.menu-divider {
  height: 1px;
  margin: 14px 0;
  background: #edf1f7;
}

/* 菜单按钮 */
.menu-item {
  display: flex;
  align-items: center;
  gap: 11px;
  width: 100%;
  margin-top: 5px;
  padding: 12px;
  border: none;
  border-radius: 10px;
  background: transparent;
  color: #475569;
  text-align: left;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
}

.menu-item:hover {
  background: #eff6ff;
  color: #2563eb;
}

.menu-icon {
  font-size: 17px;
}

.menu-arrow {
  margin-left: auto;
  color: #cbd5e1;
  font-size: 20px;
}

.logout-item {
  color: #e05252;
}

.logout-item:hover {
  background: #fff1f2;
  color: #dc2626;
}

/* 菜单动画 */
.dropdown-enter-active,
.dropdown-leave-active {
  transition: all 0.2s ease;
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

/* 移动端适配 */
@media (max-width: 1000px) {
  .nav-menu {
    gap: 15px;
  }

  .nav-menu a {
    font-size: 13px;
  }

  .search-box {
    width: 125px;
  }
}

@media (max-width: 760px) {
  .nav-container {
    padding: 0 15px;
  }

  .nav-menu,
  .search-box {
    display: none;
  }

  .nav-actions {
    gap: 12px;
  }

  .logo-text strong {
    font-size: 14px;
  }
}
.search-submit {
  flex-shrink: 0;
  padding: 5px 0 5px 8px;
  border: none;
  background: transparent;
  color: #2563eb;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

.search-submit:hover {
  color: #1d4ed8;
}
</style>
