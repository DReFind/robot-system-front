
<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'

import {
  getIndexProducts,
  getProductDetail,
  addCartItem,
  getProductCategories
} from '../api/index.js'

// 一级分类：暂时在前端配置
// 后续可以改为从数据库分类接口动态获取
// 一级机器人分类
const categories = ref([])

// 当前选中的分类 ID
const activeCategoryId = ref(null)

// 获取一级分类
const loadCategories = async () => {
  try {
    const result = await getProductCategories()
    categories.value = result || []

    // 默认选中第一个分类
    if (categories.value.length > 0) {
      activeCategoryId.value = categories.value[0].id
    }
  } catch (error) {
    console.error('获取机器人分类失败：', error)
  }
}

const products = ref([])
const activeCategory = ref('all')
const loading = ref(false)
const errorMessage = ref('')
const addingId = ref(null)

// 商品详情弹窗
const showDetail = ref(false)
const detailLoading = ref(false)
const currentProduct = ref(null)

// 根据商品分类名称匹配一级分类
// 注意：这里需要商品数据中存在 categoryName 字段
function getCategoryName(product) {
  return product.categoryName ||
    product.category?.categoryName ||
    product.category?.name ||
    ''
}

// 判断商品是否属于当前一级分类
const filteredProducts = computed(() => {
  if (activeCategoryId.value === null) {
    return []
  }

  return products.value.filter(product =>
    Number(product.categoryId) === Number(activeCategoryId.value)
  )
})

// 鼠标悬停切换一级分类
function selectCategory(categoryId) {
  activeCategory.value = categoryId
}

// 获取商品
async function loadProducts() {
  loading.value = true
  errorMessage.value = ''

  try {
    const result = await getIndexProducts()
    products.value = Array.isArray(result) ? result : []
  } catch (error) {
    console.error('获取商品失败：', error)
    errorMessage.value = error.message || '商品加载失败，请稍后重试'
  } finally {
    loading.value = false
  }
}

// 打开商品详情
async function openDetail(product) {
  showDetail.value = true
  detailLoading.value = true
  currentProduct.value = product

  try {
    const detail = await getProductDetail(product.id)

    if (detail) {
      currentProduct.value = {
        ...product,
        ...detail
      }
    }
  } catch (error) {
    console.error('获取商品详情失败：', error)
  } finally {
    detailLoading.value = false
  }
}

// 关闭详情
function closeDetail() {
  showDetail.value = false
  currentProduct.value = null
}

// 加入购物车
async function handleAddCart(product) {
  if (addingId.value !== null) return

  if (Number(product.stock) <= 0) {
    alert('该商品库存不足，暂时无法购买')
    return
  }

  addingId.value = product.id

  try {
    await addCartItem(product.id)

    window.dispatchEvent(new Event('cart-updated'))

    alert(`「${product.productName}」已成功加入购物车`)
  } catch (error) {
    console.error('加入购物车失败：', error)
    alert(error.message || '加入购物车失败，请稍后重试')
  } finally {
    addingId.value = null
  }
}

// 图片地址
function getImageUrl(product) {
  return product.coverImage || '/img/default-robot.png'
}

// 价格格式
function formatPrice(price) {
  return Number(price || 0).toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
}

onMounted(() => {
  loadCategories()
  loadProducts()
})

onUnmounted(() => {
  // 当前页面没有额外的全局事件需要清理
})
</script>

<template>
  <div class="category-page">
    <!-- 顶部导航 -->
    <Navbar />

    <main class="category-main">
      <!-- 页面标题 -->
      <section class="category-header">
        <div>
          <div class="header-tag">ROBOT PRODUCT CENTER</div>
          <h1>机器人产品分类</h1>
          <p>探索不同领域的智能机器人，发现适合您的智能解决方案。</p>
        </div>

        <!-- <div class="header-decoration">
          <span>AI</span>
          <span>ROBOT</span>
        </div> -->
      </section>

      <!-- 分类主体 -->
      <section class="category-layout">
        <!-- 左侧一级分类 -->
        <aside class="category-sidebar">
          <div class="sidebar-title">
            <span class="title-line"></span>
            <h3>产品分类</h3>
          </div>

          <div class="category-list">
            <div
  v-for="category in categories"
  :key="category.id"
  class="category-item"
  :class="{ active: activeCategoryId === category.id }"
  @mouseenter="activeCategoryId = category.id"
  @click="activeCategoryId = category.id"
>
  {{ category.categoryName }}
</div>
          </div>

          <div class="sidebar-tip">
            <span>✦</span>
            <p>选择左侧分类，探索不同类型的机器人产品。</p>
          </div>
        </aside>

        <!-- 右侧商品展示 -->
        <section class="product-section">
          <div class="product-section-header">
            <div>
              <span class="section-label">PRODUCT COLLECTION</span>
              <h2>
                {{ categories.find(item => item.id === activeCategory)?.name }}
              </h2>
              <p>为您精选的智能机器人产品</p>
            </div>

            <div class="product-count">
              <strong>{{ filteredProducts.length }}</strong>
              <span>件商品</span>
            </div>
          </div>

          <!-- 加载中 -->
          <div v-if="loading" class="status-box">
            <div class="loading-spinner"></div>
            <p>正在加载机器人产品...</p>
          </div>

          <!-- 加载失败 -->
          <div v-else-if="errorMessage" class="status-box">
            <p>{{ errorMessage }}</p>
            <button @click="loadProducts">重新加载</button>
          </div>

          <!-- 商品列表 -->
          <div v-else-if="filteredProducts.length" class="product-grid">
            <article
              v-for="product in filteredProducts"
              :key="product.id"
              class="product-card"
            >
              <div
                class="product-image"
                @click="openDetail(product)"
              >
                <img
                  :src="getImageUrl(product)"
                  :alt="product.productName"
                  @error="$event.target.src = '/img/default-robot.png'"
                />

                <span class="image-label">ROBOT</span>

                <button
                  class="view-detail"
                  @click.stop="openDetail(product)"
                >
                  查看详情
                </button>
              </div>

              <div class="product-info">
                <div class="product-brand">
                  {{ product.brand || '智能机器人' }}
                </div>

                <h3>{{ product.productName }}</h3>

                <p class="product-model">
                  型号：{{ product.productCode || product.model || '暂无型号' }}
                </p>

                <div class="product-bottom">
                  <div class="price-area">
                    <span class="price-symbol">¥</span>
                    <strong>{{ formatPrice(product.price) }}</strong>
                  </div>

                  <span class="stock">
                    库存 {{ product.stock ?? 0 }}
                  </span>
                </div>

                <button
                  class="add-cart-btn"
                  :disabled="addingId === product.id || Number(product.stock) <= 0"
                  @click="handleAddCart(product)"
                >
                  {{
                    addingId === product.id
                      ? '正在加入...'
                      : Number(product.stock) <= 0
                        ? '暂时缺货'
                        : '+ 加入购物车'
                  }}
                </button>
              </div>
            </article>
          </div>

          <!-- 没有商品 -->
          <div v-else class="empty-box">
            <div class="empty-icon">🤖</div>
            <h3>该分类暂时没有商品</h3>
            <p>请选择其他机器人分类，查看更多产品。</p>
          </div>
        </section>
      </section>
    </main>

    <!-- 商品详情弹窗 -->
    <div
      v-if="showDetail"
      class="detail-mask"
      @click.self="closeDetail"
    >
      <div class="detail-modal">
        <button class="close-btn" @click="closeDetail">×</button>

        <div v-if="currentProduct" class="detail-content">
          <div class="detail-image">
            <img
              :src="getImageUrl(currentProduct)"
              :alt="currentProduct.productName"
            />
          </div>

          <div class="detail-info">
            <span class="detail-label">ROBOT PRODUCT DETAILS</span>

            <h2>{{ currentProduct.productName }}</h2>

            <p class="detail-brand">
              {{ currentProduct.brand || '智能机器人' }}
            </p>

            <div class="detail-price">
              ¥{{ formatPrice(currentProduct.price) }}
            </div>

            <div class="detail-divider"></div>

            <div v-if="detailLoading" class="detail-loading">
              正在加载详细信息...
            </div>

            <div class="detail-fields">
              <div>
                <span>产品型号</span>
                <strong>
                  {{ currentProduct.productCode || currentProduct.model || '暂无' }}
                </strong>
              </div>

              <div>
                <span>库存数量</span>
                <strong>{{ currentProduct.stock ?? 0 }}</strong>
              </div>

              <div>
                <span>产品品牌</span>
                <strong>{{ currentProduct.brand || '暂无' }}</strong>
              </div>

              <div>
                <span>产品分类</span>
                <strong>{{ getCategoryName(currentProduct) || '暂无' }}</strong>
              </div>
            </div>

            <div class="detail-description">
              <h4>产品介绍</h4>
              <p>
                {{ currentProduct.description || '暂无产品介绍' }}
              </p>
            </div>

            <div
              v-if="currentProduct.specifications"
              class="detail-description"
            >
              <h4>产品参数</h4>
              <pre>{{ typeof currentProduct.specifications === 'string'
                ? currentProduct.specifications
                : JSON.stringify(currentProduct.specifications, null, 2) }}</pre>
            </div>

            <button
              class="detail-cart-btn"
              :disabled="Number(currentProduct.stock) <= 0"
              @click="handleAddCart(currentProduct)"
            >
              {{ Number(currentProduct.stock) <= 0 ? '暂时缺货' : '加入购物车' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import Navbar from '../components/Navbar.vue'

export default {
  components: {
    Navbar
  }
}
</script>

<style scoped>
* {
  box-sizing: border-box;
}

.category-page {
  min-height: 100vh;
  background: #f5f8fc;
  color: #1d2c42;
}

.category-main {
  max-width: 1440px;
  margin: 0 auto;
  padding: 45px 5% 80px;
}

/* 页面标题 */
.category-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  min-height: 175px;
  padding: 35px 45px;
  margin-bottom: 35px;
  border-radius: 18px;
  background: linear-gradient(120deg, #e9f4ff, #ffffff);
  border: 1px solid #e0ebf7;
  overflow: hidden;
}

.header-tag,
.section-label,
.detail-label {
  color: #3689d7;
  font-size: 11px;
  letter-spacing: 2px;
  font-weight: 700;
}

.category-header h1 {
  font-size: 32px;
  margin: 13px 0;
  color: #17365c;
}

.category-header p {
  margin: 0;
  color: #7c8da3;
  font-size: 14px;
}

.header-decoration {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 130px;
  height: 130px;
  border-radius: 50%;
  background: #dceeff;
  color: #4b9de4;
  font-weight: 800;
  transform: rotate(-12deg);
}

.header-decoration span:first-child {
  font-size: 38px;
}

.header-decoration span:last-child {
  font-size: 12px;
  letter-spacing: 3px;
}

/* 分类布局 */
.category-layout {
  display: grid;
  grid-template-columns: 245px minmax(0, 1fr);
  gap: 25px;
  align-items: start;
}

/* 左侧分类 */
.category-sidebar {
  padding: 24px 17px;
  background: #fff;
  border: 1px solid #e8eef6;
  border-radius: 15px;
  box-shadow: 0 5px 20px rgba(35, 75, 120, 0.04);
}

.sidebar-title {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 8px 18px;
  border-bottom: 1px solid #edf1f6;
}

.title-line {
  width: 4px;
  height: 18px;
  border-radius: 5px;
  background: #398ee0;
}

.sidebar-title h3 {
  margin: 0;
  font-size: 17px;
  color: #263e5c;
}

.category-list {
  padding-top: 12px;
}

.category-item {
  display: flex;
  align-items: center;
  gap: 12px;
  height: 53px;
  padding: 0 12px;
  margin-bottom: 5px;
  border-radius: 9px;
  cursor: pointer;
  color: #62758d;
  transition: all 0.2s ease;
}

.category-item:hover,
.category-item.active {
  color: #287cc9;
  background: #eaf4ff;
}

.category-item.active {
  font-weight: 700;
}

.category-icon {
  font-size: 19px;
}

.category-name {
  flex: 1;
  font-size: 14px;
}

.category-arrow {
  font-size: 22px;
}

.sidebar-tip {
  margin-top: 22px;
  padding: 14px;
  border-radius: 10px;
  background: #f2f8ff;
  color: #7794b3;
  font-size: 12px;
  line-height: 1.7;
}

.sidebar-tip span {
  color: #3c91df;
}

.sidebar-tip p {
  margin: 5px 0 0;
}

/* 右侧商品 */
.product-section {
  min-width: 0;
  padding: 27px;
  border-radius: 15px;
  background: #fff;
  border: 1px solid #e8eef6;
  box-shadow: 0 5px 20px rgba(35, 75, 120, 0.04);
}

.product-section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 24px;
  margin-bottom: 23px;
  border-bottom: 1px solid #edf1f6;
}

.product-section-header h2 {
  margin: 9px 0 6px;
  color: #203b5e;
  font-size: 23px;
}

.product-section-header p {
  margin: 0;
  font-size: 13px;
  color: #91a0b2;
}

.product-count {
  display: flex;
  align-items: baseline;
  gap: 6px;
  color: #91a0b2;
  font-size: 13px;
}

.product-count strong {
  color: #378bd6;
  font-size: 26px;
}

/* 商品网格 */
.product-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
}

.product-card {
  min-width: 0;
  overflow: hidden;
  border: 1px solid #edf1f6;
  border-radius: 13px;
  background: #fff;
  transition: all 0.25s ease;
}

.product-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 12px 30px rgba(40, 100, 160, 0.11);
  border-color: #cce4fa;
}

.product-image {
  position: relative;
  height: 205px;
  padding: 15px;
  background: #f4f8fc;
  cursor: pointer;
  overflow: hidden;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  transition: transform 0.3s ease;
}

.product-card:hover .product-image img {
  transform: scale(1.05);
}

.image-label {
  position: absolute;
  top: 12px;
  left: 12px;
  padding: 5px 9px;
  border-radius: 5px;
  background: rgba(55, 137, 211, 0.1);
  color: #368bd5;
  font-size: 10px;
  letter-spacing: 1px;
}

.view-detail {
  position: absolute;
  bottom: 12px;
  right: 12px;
  border: 0;
  border-radius: 20px;
  padding: 6px 12px;
  background: #fff;
  color: #378bd6;
  font-size: 11px;
  cursor: pointer;
  opacity: 0;
  transition: opacity 0.2s;
}

.product-card:hover .view-detail {
  opacity: 1;
}

.product-info {
  padding: 16px;
}

.product-brand {
  color: #4594d7;
  font-size: 11px;
  margin-bottom: 8px;
}

.product-info h3 {
  height: 22px;
  overflow: hidden;
  margin: 0 0 9px;
  color: #263d5b;
  font-size: 15px;
}

.product-model {
  margin: 0;
  color: #9aa8b8;
  font-size: 12px;
}

.product-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 18px 0 13px;
}

.price-area {
  color: #e66d54;
}

.price-symbol {
  font-size: 12px;
}

.price-area strong {
  font-size: 20px;
}

.stock {
  color: #8d9caf;
  font-size: 11px;
}

.add-cart-btn,
.detail-cart-btn {
  width: 100%;
  height: 38px;
  border: none;
  border-radius: 7px;
  background: linear-gradient(100deg, #398fdf, #5aabea);
  color: #fff;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
}

.add-cart-btn:hover,
.detail-cart-btn:hover {
  background: #247ac9;
}

.add-cart-btn:disabled,
.detail-cart-btn:disabled {
  background: #bdc8d4;
  cursor: not-allowed;
}

/* 空状态和加载状态 */
.status-box,
.empty-box {
  min-height: 300px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #94a3b5;
  font-size: 14px;
}

.status-box button {
  border: none;
  background: #398fdf;
  color: #fff;
  padding: 9px 20px;
  border-radius: 6px;
  cursor: pointer;
}

.loading-spinner {
  width: 30px;
  height: 30px;
  border: 3px solid #dcecfb;
  border-top-color: #398fdf;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.empty-icon {
  font-size: 50px;
}

.empty-box h3 {
  color: #526b88;
  font-size: 17px;
}

/* 商品详情弹窗 */
.detail-mask {
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
  background: rgba(16, 35, 57, 0.55);
  backdrop-filter: blur(5px);
}

.detail-modal {
  position: relative;
  width: 900px;
  max-width: 100%;
  max-height: 90vh;
  overflow-y: auto;
  border-radius: 16px;
  background: #fff;
}

.close-btn {
  position: absolute;
  top: 12px;
  right: 17px;
  z-index: 2;
  width: 35px;
  height: 35px;
  border: none;
  border-radius: 50%;
  background: #edf4fb;
  color: #54718e;
  font-size: 25px;
  cursor: pointer;
}

.detail-content {
  display: grid;
  grid-template-columns: 42% 58%;
}

.detail-image {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 35px;
  background: #f2f7fc;
  min-height: 450px;
}

.detail-image img {
  width: 100%;
  max-height: 350px;
  object-fit: contain;
}

.detail-info {
  padding: 40px 35px;
}

.detail-info h2 {
  margin: 13px 0 8px;
  font-size: 24px;
  color: #203d60;
}

.detail-brand {
  color: #8b9caf;
  font-size: 13px;
}

.detail-price {
  margin-top: 20px;
  color: #e66d54;
  font-size: 27px;
  font-weight: 700;
}

.detail-divider {
  height: 1px;
  margin: 22px 0;
  background: #eaf0f6;
}

.detail-fields {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 17px;
}

.detail-fields div {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.detail-fields span {
  color: #9aa8b8;
  font-size: 12px;
}

.detail-fields strong {
  color: #425b78;
  font-size: 13px;
}

.detail-description {
  margin-top: 22px;
}

.detail-description h4 {
  margin: 0 0 9px;
  color: #354e6d;
  font-size: 14px;
}

.detail-description p,
.detail-description pre {
  color: #8191a4;
  font-size: 12px;
  line-height: 1.8;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.detail-loading {
  color: #398fdf;
  font-size: 12px;
  margin-bottom: 12px;
}

.detail-cart-btn {
  margin-top: 25px;
  height: 43px;
}

/* 响应式 */
@media (max-width: 1100px) {
  .product-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 750px) {
  .category-main {
    padding: 20px 4% 50px;
  }

  .category-header {
    padding: 25px;
  }

  .header-decoration {
    display: none;
  }

  .category-layout {
    grid-template-columns: 1fr;
  }

  .category-list {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
  }

  .category-item {
    width: calc(50% - 5px);
  }

  .product-grid {
    grid-template-columns: 1fr;
  }

  .detail-content {
    grid-template-columns: 1fr;
  }

  .detail-image {
    min-height: 220px;
  }

  .detail-image img {
    max-height: 180px;
  }
}
</style>
