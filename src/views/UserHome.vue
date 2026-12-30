
<script setup>
import { ref, onMounted } from 'vue'
import Navbar from '../components/Navbar.vue'
import HeroBanner from '../components/HeroBanner.vue'
import RobotCard from '../components/RobotCard.vue'
import { getIndexProducts } from '../api/index.js'

// 首页产品列表
const robots = ref([])

// 加载状态
const loading = ref(false)

// 错误信息
const errorMessage = ref('')

// 获取首页产品
async function loadProducts() {
  loading.value = true
  errorMessage.value = ''

  try {
    robots.value = await getIndexProducts()
    console.log('首页产品数据：', robots.value)
  } catch (error) {
    console.error('获取首页产品失败：', error)
    errorMessage.value = error.message || '获取产品失败'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadProducts()
})
</script>

<template>
  <div class="page">
    <Navbar />

    <HeroBanner />

    <section id="products" class="robot-section">
      <div class="section-header">
        <div>
          <span class="section-small-title">ROBOT PRODUCTS</span>
          <h2>热门机器人产品</h2>
          <p>探索适用于不同应用场景的智能机器人</p>
        </div>

        <button class="more-btn">
          查看全部产品 <span>→</span>
        </button>
      </div>

      <!-- 加载中 -->
      <div v-if="loading" class="loading">
        正在加载产品...
      </div>

      <!-- 加载失败 -->
      <div v-else-if="errorMessage" class="error-message">
        {{ errorMessage }}
      </div>

      <!-- 没有产品 -->
      <div v-else-if="robots.length === 0" class="empty-message">
        暂无产品
      </div>

      <!-- 产品列表 -->
    <div class="robot-grid">
  <p v-if="loading">正在加载产品...</p>

  <p v-else-if="robots.length === 0">
    暂无产品数据
  </p>

  <RobotCard
    v-else
    v-for="robot in robots"
    :key="robot.id"
    :robot="robot"
  />
</div>
    </section>

    <footer class="footer">
      <div class="footer-content">
        <div>
          <h3>ROBOT<span>SHOP</span></h3>
          <p>智能机器人产品销售平台</p>
        </div>

        <div class="footer-right">
          <div class="contact-list">
            <a
              class="contact-item"
              href="https://github.com/DReFind"
              target="_blank"
              rel="noreferrer"
            >
              <span class="contact-icon github-icon">GH</span>
              <span class="contact-copy">
                <small>GitHub</small>
                <strong>DReFind</strong>
              </span>
            </a>

            <div class="contact-item">
              <span class="contact-icon qq-icon">QQ</span>
              <span class="contact-copy">
                <small>QQ</small>
                <strong>2952235159</strong>
              </span>
            </div>
          </div>

          <div class="copyright">
            © 2026 Robot Shop. 版权归作者所有。
          </div>
        </div>
      </div>
    </footer>
  </div>
</template>
