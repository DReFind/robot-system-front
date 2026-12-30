
<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getProductDetail } from '../api/index.js'

const route = useRoute()
const router = useRouter()

const detail = ref(null)
const loading = ref(false)
const errorMessage = ref('')

// 参数配置
const detailItems = [
  { key: 'brand', label: '品牌', icon: '✦' },
  { key: 'model', label: '产品型号', icon: '▦' },
  { key: 'batteryLife', label: '电池续航', icon: '◷' },
  { key: 'loadCapacity', label: '负载能力', icon: '⚖' },
  { key: 'screenSize', label: '屏幕尺寸', icon: '▣' }
]

// 获取商品详细参数
async function loadProductDetail() {
  loading.value = true
  errorMessage.value = ''

  try {
    const id = route.params.id
    detail.value = await getProductDetail(id)

    console.log('商品详细参数：', detail.value)
  } catch (error) {
    console.error('获取商品详细参数失败：', error)
    errorMessage.value = error.message || '获取商品详情失败'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadProductDetail()
})
</script>

<template>
  <div class="detail-page">

    <!-- 顶部导航 -->
    <header class="detail-header">
      <div class="header-inner">
        <div class="logo" @click="router.push('/UserHome')">
          <span class="logo-icon">R</span>
          <span>ROBOT<span class="logo-blue">SHOP</span></span>
        </div>

        <button class="back-btn" @click="router.back()">
          <span>←</span>
          返回商品列表
        </button>
      </div>
    </header>

    <main class="main-content">

      <!-- 面包屑 -->
      <div class="breadcrumb">
        <span @click="router.push('/UserHome')">首页</span>
        <span>/</span>
        <span>商品详情</span>
      </div>

      <!-- 页面标题 -->
      <section class="page-heading">
        <div>
          <span class="heading-label">PRODUCT DETAILS</span>
          <h1>产品详细参数</h1>
          <p>了解机器人产品的核心性能与技术参数</p>
        </div>

        <div class="heading-decoration">
          ROBOTICS
        </div>
      </section>

      <!-- 加载状态 -->
      <div v-if="loading" class="state-card">
        <div class="loader"></div>
        <p>正在获取商品详细信息...</p>
      </div>

      <!-- 错误状态 -->
      <div v-else-if="errorMessage" class="state-card error-state">
        <div class="error-icon">!</div>
        <h3>获取商品详情失败</h3>
        <p>{{ errorMessage }}</p>
        <button @click="loadProductDetail">重新加载</button>
      </div>

      <!-- 商品参数 -->
      <template v-else-if="detail">

        <section class="detail-card">

          <div class="card-top">
            <div class="card-title">
              <span class="title-icon">⌘</span>
              <div>
                <h2>核心技术参数</h2>
                <p>CORE SPECIFICATIONS</p>
              </div>
            </div>

            <span class="parameter-count">05 PARAMETERS</span>
          </div>

          <div class="parameter-grid">
            <div
              v-for="(item, index) in detailItems"
              :key="item.key"
              class="parameter-item"
            >
              <div class="parameter-top">
                <span class="parameter-icon">{{ item.icon }}</span>
                <span class="parameter-number">
                  0{{ index + 1 }}
                </span>
              </div>

              <div class="parameter-label">
                {{ item.label }}
              </div>

              <div class="parameter-value">
                {{ detail[item.key] || '暂无数据' }}
              </div>
            </div>
          </div>

          <div class="card-bottom">
            <span class="blue-dot"></span>
            数据由系统实时获取
          </div>
        </section>

        <!-- 底部说明 -->
        <section class="info-banner">
          <div class="info-symbol">✧</div>

          <div>
            <h3>智能机器人 · 技术参数</h3>
            <p>
              以上参数展示了该机器人产品的核心配置信息，
              可帮助您进一步了解产品性能。
            </p>
          </div>

          <div class="info-decoration">ROBOT</div>
        </section>

      </template>

    </main>

    <footer class="detail-footer">
      <span>ROBOTSHOP</span>
      <span>© 2026 智能机器人产品销售平台</span>
    </footer>

  </div>
</template>

<style scoped>
* {
  box-sizing: border-box;
}

.detail-page {
  min-height: 100vh;
  background: #f5f7fb;
  color: #17243a;
}

/* 顶部导航 */
.detail-header {
  height: 76px;
  background: #fff;
  border-bottom: 1px solid #edf0f5;
}

.header-inner {
  max-width: 1200px;
  height: 100%;
  margin: auto;
  padding: 0 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 19px;
  font-weight: 800;
  letter-spacing: 1px;
  cursor: pointer;
}

.logo-icon {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: #1769e0;
  color: #fff;
  display: grid;
  place-items: center;
}

.logo-blue {
  color: #1769e0;
}

.back-btn {
  padding: 10px 17px;
  border: 1px solid #e5eaf2;
  border-radius: 8px;
  background: #fff;
  color: #536178;
  cursor: pointer;
  transition: .2s;
}

.back-btn:hover {
  color: #1769e0;
  border-color: #1769e0;
}

.back-btn span {
  margin-right: 8px;
}

/* 主体 */
.main-content {
  max-width: 1200px;
  margin: auto;
  padding: 35px 24px 70px;
}

.breadcrumb {
  display: flex;
  gap: 12px;
  color: #9aa5b5;
  font-size: 13px;
}

.breadcrumb span:first-child {
  cursor: pointer;
}

.breadcrumb span:first-child:hover {
  color: #1769e0;
}

/* 页面标题 */
.page-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 45px 0 35px;
  overflow: hidden;
}

.heading-label {
  color: #1769e0;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 3px;
}

.page-heading h1 {
  margin: 12px 0;
  font-size: 32px;
  font-weight: 750;
  letter-spacing: 1px;
}

.page-heading p {
  margin: 0;
  color: #8b97a9;
  font-size: 14px;
}

.heading-decoration {
  font-size: 48px;
  font-weight: 900;
  color: #e8edf6;
  letter-spacing: 5px;
}

/* 参数卡片 */
.detail-card {
  background: #fff;
  border-radius: 16px;
  padding: 35px;
  box-shadow: 0 8px 35px rgba(32, 57, 91, .045);
}

.card-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 28px;
  border-bottom: 1px solid #edf0f5;
}

.card-title {
  display: flex;
  align-items: center;
  gap: 14px;
}

.title-icon {
  width: 46px;
  height: 46px;
  border-radius: 12px;
  background: #edf4ff;
  color: #1769e0;
  display: grid;
  place-items: center;
  font-size: 25px;
}

.card-title h2 {
  font-size: 19px;
  margin: 0 0 5px;
}

.card-title p {
  margin: 0;
  font-size: 10px;
  letter-spacing: 2px;
  color: #a1aabb;
}

.parameter-count {
  color: #9aa5b5;
  font-size: 11px;
  letter-spacing: 1px;
}

/* 参数网格 */
.parameter-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 18px;
  padding: 30px 0;
}

.parameter-item {
  min-height: 155px;
  padding: 22px;
  border: 1px solid #edf0f5;
  border-radius: 12px;
  background: #fbfcfe;
  transition: .25s;
}

.parameter-item:hover {
  transform: translateY(-4px);
  border-color: #b8d2fa;
  box-shadow: 0 8px 22px rgba(23, 105, 224, .07);
}

.parameter-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.parameter-icon {
  width: 35px;
  height: 35px;
  display: grid;
  place-items: center;
  border-radius: 9px;
  background: #edf4ff;
  color: #1769e0;
  font-size: 19px;
}

.parameter-number {
  color: #c3ccda;
  font-size: 12px;
}

.parameter-label {
  margin-top: 19px;
  font-size: 13px;
  color: #8491a4;
}

.parameter-value {
  margin-top: 8px;
  font-size: 21px;
  font-weight: 700;
  color: #1b2b45;
  overflow-wrap: anywhere;
}

.card-bottom {
  display: flex;
  align-items: center;
  gap: 9px;
  color: #a0aabb;
  font-size: 12px;
  padding-top: 20px;
  border-top: 1px solid #edf0f5;
}

.blue-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #22b477;
}

/* 底部说明 */
.info-banner {
  margin-top: 25px;
  padding: 28px 32px;
  border-radius: 14px;
  background: linear-gradient(110deg, #1558bd, #287fe8);
  color: #fff;
  display: flex;
  align-items: center;
  gap: 20px;
  position: relative;
  overflow: hidden;
}

.info-symbol {
  font-size: 36px;
}

.info-banner h3 {
  margin: 0 0 9px;
  font-size: 17px;
}

.info-banner p {
  margin: 0;
  font-size: 13px;
  line-height: 1.8;
  color: #d7e7ff;
}

.info-decoration {
  position: absolute;
  right: 30px;
  font-size: 48px;
  font-weight: 900;
  color: rgba(255,255,255,.12);
}

/* 加载和错误 */
.state-card {
  min-height: 280px;
  background: #fff;
  border-radius: 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #8995a8;
  gap: 15px;
}

.loader {
  width: 32px;
  height: 32px;
  border: 3px solid #e5edfa;
  border-top-color: #1769e0;
  border-radius: 50%;
  animation: spin .8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.error-icon {
  width: 42px;
  height: 42px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: #fff0f0;
  color: #e05252;
  font-size: 24px;
}

.error-state h3 {
  margin: 0;
  color: #26344a;
}

.error-state p {
  margin: 0;
}

.error-state button {
  padding: 9px 20px;
  border: none;
  border-radius: 7px;
  background: #1769e0;
  color: #fff;
  cursor: pointer;
}

/* 页脚 */
.detail-footer {
  min-height: 75px;
  padding: 20px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #fff;
  border-top: 1px solid #edf0f5;
  color: #a1aabb;
  font-size: 12px;
}

.detail-footer span:first-child {
  font-weight: 800;
  letter-spacing: 1px;
  color: #1769e0;
}

@media (max-width: 768px) {
  .main-content {
    padding: 25px 16px 45px;
  }

  .page-heading {
    margin: 30px 0 25px;
  }

  .page-heading h1 {
    font-size: 25px;
  }

  .heading-decoration {
    display: none;
  }

  .detail-card {
    padding: 20px;
  }

  .parameter-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }

  .parameter-item {
    padding: 15px;
  }

  .parameter-value {
    font-size: 17px;
  }

  .parameter-count {
    display: none;
  }

  .info-decoration {
    display: none;
  }

  .detail-footer {
    flex-direction: column;
    gap: 10px;
  }
}
</style>
