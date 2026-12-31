<script setup>
import { ref, onMounted,onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { searchProducts, addCartItem ,getCartItems} from '../api/index.js'

const route = useRoute()
const router = useRouter()

const keyword = ref('')
const searchInput = ref('')
const products = ref([])
const loading = ref(false)
const errorMessage = ref('')
// 已加入购物车的商品ID
const addedProductIds = ref([])

// 正在加入购物车的商品ID
const addingProductIds = ref([])


// 根据购物车数据同步所有商品的心形状态
async function syncCartStatus() {
  try {
    const cartItems = await getCartItems()

    addedProductIds.value = cartItems.map(
      item => Number(item.productId)
    )
  } catch (error) {
    console.error('同步购物车状态失败：', error)
  }
}
// 加载商品搜索结果
async function loadProducts() {
  if (!keyword.value.trim()) {
    products.value = []
    errorMessage.value = '请输入商品名称或关键词'
    return
  }

  loading.value = true
  errorMessage.value = ''


  try {
    // 调用后端搜索接口
    products.value = await searchProducts(keyword.value)
  } catch (error) {
    console.error('搜索商品失败：', error)
    errorMessage.value = error.message || '搜索失败，请稍后重试'
    products.value = []
  } finally {
    loading.value = false
  }
}

// 点击搜索按钮或按回车
async function handleAddCart(product) {
  if (addingProductIds.value.includes(product.id)) return

  addingProductIds.value.push(product.id)

  try {
    await addCartItem(product.id)

    await syncCartStatus()

    window.dispatchEvent(new Event('cart-updated'))

    alert(`「${product.productName}」已成功加入购物车！`)
  } catch (error) {
    console.error('加入购物车失败：', error)
    alert(error.message || '加入购物车失败')
  } finally {
    addingProductIds.value = addingProductIds.value.filter(
      id => id !== product.id
    )
  }
}

// 跳转商品详情
function goToDetail(id) {
  router.push({
    name: 'ProductDetail',
    params: { id }
  })
}
// 加入购物车
// async function handleAddCart(product) {
//   try {
//     await addCartItem(product.id)

//     alert(`「${product.productName}」已成功加入购物车！`)
//     window.dispatchEvent(new Event('cart-updated'))
//   } catch (error) {
//     console.error('加入购物车失败：', error)
//     alert(error.message || '加入购物车失败，请稍后重试')
//   }
// }
// 库存状态文字
function stockText(stock) {
  if (Number(stock) <= 0) return '暂时缺货'
  if (Number(stock) <= 10) return '库存紧张'
  return '有库存'
}

// 库存状态样式
function stockClass(stock) {
  if (Number(stock) <= 0) return 'stock-empty'
  if (Number(stock) <= 10) return 'stock-low'
  return 'stock-normal'
}

onMounted(() => {
  keyword.value = String(route.query.keyword || '').trim()
  searchInput.value = keyword.value

  loadProducts()
  syncCartStatus()

  window.addEventListener('cart-updated', syncCartStatus)
})

onUnmounted(() => {
  window.removeEventListener('cart-updated', syncCartStatus)
})
</script>

<template>
  <div class="search-page">

    <!-- 顶部导航 -->
    <header class="search-header">
      <div class="header-inner">

        <div class="logo" @click="router.push('/UserHome')">
          <div class="logo-icon">🤖</div>

          <div class="logo-text">
            <strong>机器人产品销售平台</strong>
            <span>ROBOT SHOP</span>
          </div>
        </div>

        <button class="back-btn" @click="router.push('/UserHome')">
          ← 返回首页
        </button>

      </div>
    </header>

    <main class="main-content">

      <!-- 搜索横幅 -->
      <section class="search-banner">

        <div class="banner-label">PRODUCT SEARCH</div>

        <h1>探索智能机器人</h1>

        <p>寻找适合您的智能机器人产品，发现更多智能科技。</p>

        <!-- 搜索框 -->
        <div class="keyword-box">

          <span class="search-icon">⌕</span>

          <input v-model="searchInput" type="text" placeholder="请输入商品名称或关键词" @keyup.enter="handleSearch" />

          <button @click="handleSearch" :disabled="loading">
            {{ loading ? '搜索中...' : '搜索' }}
          </button>

        </div>

      </section>

      <!-- 搜索结果标题 -->
      <section class="result-heading">

        <div>
          <h2>搜索结果</h2>

          <p>
            关键词：
            <strong>{{ keyword || '暂无' }}</strong>
          </p>
        </div>

        <div v-if="!loading && !errorMessage" class="result-count">
          共找到
          <strong>{{ products.length }}</strong>
          件商品
        </div>

      </section>

      <!-- 加载状态 -->
      <div v-if="loading" class="state-card">

        <div class="loader"></div>

        <p>正在为您搜索商品...</p>

      </div>

      <!-- 错误或无结果 -->
      <div v-else-if="errorMessage || products.length === 0" class="empty-card">

        <div class="empty-icon">⌕</div>

        <h3>
          {{ errorMessage || '没有找到相关商品' }}
        </h3>

        <p>试试更换关键词，或者搜索其他机器人产品。</p>

        <button @click="router.push('/UserHome')">
          返回首页
        </button>

      </div>

      <!-- 商品列表 -->
      <section v-else class="product-list">

        <article v-for="product in products" :key="product.id" class="product-card" @click="goToDetail(product.id)">
          <button
  class="heart-btn"
  :class="{
    'is-added': addedProductIds.includes(Number(product.id))
  }"
  :disabled="addingProductIds.includes(product.id)"
  @click.stop="handleAddCart(product)"
  title="加入购物车"
>
  {{
    addingProductIds.includes(product.id)
      ? '…'
      : addedProductIds.includes(Number(product.id))
        ? '♥'
        : '♡'
  }}
</button>
          <!-- 商品图片 -->
          <div class="product-image">

            <img v-if="product.coverImage" :src="product.coverImage" :alt="product.productName" />

            <div v-else class="no-image">
              <span>🤖</span>
              <small>暂无商品图片</small>
            </div>

          </div>


          <!-- 商品信息 -->
          <div class="product-content">

            <div class="product-title-row">

              <h3>{{ product.productName }}</h3>

              <span class="product-code">
                {{ product.productCode || '暂无编号' }}
              </span>

            </div>

            <div class="product-basic">
              <span>品牌：{{ product.brand || '暂无' }}</span>
              <span>型号：{{ product.model || '暂无' }}</span>
            </div>

            <p class="product-description">
              {{ product.description || '暂无商品描述' }}
            </p>

            <div class="product-footer">

              <div class="product-data">

                <span :class="stockClass(product.stock)">
                  {{ stockText(product.stock) }}
                </span>

                <span>库存：{{ product.stock }}</span>

                <span>销量：{{ product.sales }}</span>

              </div>

              <div class="product-price">
                <span>¥</span>
                {{ Number(product.price).toLocaleString('zh-CN', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2
                }) }}
              </div>

            </div>

            <div class="detail-link">
              查看商品详情
              <span>→</span>
            </div>

          </div>

        </article>

      </section>

    </main>

    <!-- 页脚 -->
    <footer class="search-footer">
      <strong>ROBOT SHOP</strong>
      <span>© 2026 机器人产品销售平台</span>
    </footer>

  </div>
</template>

<style scoped>
* {
  box-sizing: border-box;
}

.search-page {
  min-height: 100vh;
  background: #f5f7fb;
  color: #17243b;
}

/* 顶部导航 */
.search-header {
  height: 76px;
  background: white;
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
  gap: 11px;
  cursor: pointer;
}

.logo-icon {
  width: 43px;
  height: 43px;
  display: grid;
  place-items: center;
  border-radius: 13px;
  background: linear-gradient(135deg, #2563eb, #60a5fa);
  font-size: 23px;
}

.logo-text {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.logo-text strong {
  font-size: 16px;
}

.logo-text span {
  color: #94a3b8;
  font-size: 10px;
  letter-spacing: 2px;
}

.back-btn {
  padding: 10px 18px;
  border: 1px solid #e5eaf2;
  border-radius: 9px;
  background: white;
  color: #64748b;
  cursor: pointer;
  transition: .2s;
}

.back-btn:hover {
  color: #2563eb;
  border-color: #2563eb;
}

/* 页面主体 */
.main-content {
  max-width: 1100px;
  margin: auto;
  padding: 38px 24px 70px;
}

/* 搜索横幅 */
.search-banner {
  padding: 40px 45px;
  border-radius: 18px;
  background: linear-gradient(120deg, #1558bd, #3888ee);
  color: white;
  box-shadow: 0 10px 30px rgba(37, 99, 235, .13);
}

.banner-label {
  color: #bfdbfe;
  font-size: 11px;
  letter-spacing: 3px;
  font-weight: 700;
}

.search-banner h1 {
  margin: 13px 0 10px;
  font-size: 30px;
}

.search-banner p {
  margin: 0;
  color: #dbeafe;
  font-size: 14px;
}

/* 搜索框 */
.keyword-box {
  display: flex;
  align-items: center;
  gap: 12px;
  max-width: 620px;
  height: 50px;
  margin-top: 27px;
  padding: 0 15px;
  border-radius: 9px;
  background: white;
  color: #64748b;
}

.search-icon {
  font-size: 25px;
}

.keyword-box input {
  flex: 1;
  min-width: 0;
  height: 100%;
  border: none;
  outline: none;
  color: #334155;
  font-size: 14px;
  background: transparent;
}

.keyword-box input::placeholder {
  color: #aab4c3;
}

.keyword-box button {
  flex-shrink: 0;
  min-width: 65px;
  padding: 9px 15px;
  border: none;
  border-radius: 7px;
  background: #2563eb;
  color: white;
  font-size: 13px;
  cursor: pointer;
  transition: .2s;
}

.keyword-box button:hover {
  background: #1d4ed8;
}

.keyword-box button:disabled {
  opacity: .65;
  cursor: not-allowed;
}

/* 搜索结果标题 */
.result-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 38px 0 22px;
}

.result-heading h2 {
  margin: 0 0 9px;
  font-size: 21px;
}

.result-heading p {
  margin: 0;
  color: #94a3b8;
  font-size: 13px;
}

.result-heading p strong {
  color: #2563eb;
}

.result-count {
  color: #94a3b8;
  font-size: 13px;
}

.result-count strong {
  color: #2563eb;
  font-size: 18px;
}

/* 商品列表 */
.product-list {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.product-card {
  position: relative;
}

/* 商品卡片右上角心形 */
.product-card .heart-btn {
  position: absolute;
  top: 15px;
  right: 15px;
  z-index: 5;

  width: 36px;
  height: 36px;

  border: none;
  border-radius: 50%;

  background: #f1f5f9;
  color: #64748b;

  font-size: 23px;
  line-height: 1;

  cursor: pointer;
  transition: all 0.25s;


  
}
/* 已加入购物车：红色实心心形 */
.product-card .heart-btn.is-added {
  color: #e53935;
  background: #fff1f0;
}

/* 已加入状态下鼠标悬停 */
.product-card .heart-btn.is-added:hover {
  color: #c62828;
  background: #ffe0dd;
}

/* 正在添加时 */
.product-card .heart-btn:disabled {
  cursor: not-allowed;
  opacity: 0.7;
}

.product-card .heart-btn:not(.is-added):hover {
  background: #2563eb;
  color: white;
  transform: scale(1.1);
}

.product-card {
  display: flex;
  gap: 25px;
  padding: 22px;
  border: 1px solid #edf0f5;
  border-radius: 15px;
  background: white;
  cursor: pointer;
  transition: all .25s;
}

.product-card:hover {
  transform: translateY(-3px);
  border-color: #bfdbfe;
  box-shadow: 0 10px 30px rgba(30, 70, 130, .07);
}

.product-image {
  width: 215px;
  height: 190px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  overflow: hidden;
  border-radius: 11px;
  background: #f5f7fb;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  transition: transform .3s;
}

.product-card:hover .product-image img {
  transform: scale(1.05);
}

.no-image {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  color: #94a3b8;
}

.no-image span {
  font-size: 42px;
}

.no-image small {
  font-size: 11px;
}

.product-content {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.product-title-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.product-title-row h3 {
  margin: 0;
  color: #1e293b;
  font-size: 19px;
}

.product-code {
  color: #a0aaba;
  font-size: 11px;
}

.product-basic {
  display: flex;
  gap: 25px;
  margin-top: 13px;
  color: #7b8799;
  font-size: 13px;
}

.product-description {
  margin: 17px 0;
  color: #8b97a9;
  font-size: 13px;
  line-height: 1.7;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
}

.product-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: auto;
}

.product-data {
  display: flex;
  align-items: center;
  gap: 17px;
  color: #94a3b8;
  font-size: 12px;
}

.stock-normal {
  color: #16a36a;
}

.stock-low {
  color: #d97706;
}

.stock-empty {
  color: #dc5555;
}

.product-price {
  color: #2563eb;
  font-size: 23px;
  font-weight: 750;
}

.product-price span {
  font-size: 14px;
}

.detail-link {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 8px;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #f0f2f6;
  color: #2563eb;
  font-size: 12px;
  font-weight: 600;
}

.detail-link span {
  font-size: 17px;
  transition: transform .2s;
}

.product-card:hover .detail-link span {
  transform: translateX(5px);
}

/* 空状态 */
.empty-card,
.state-card {
  min-height: 280px;
  padding: 35px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  border-radius: 15px;
  background: white;
  text-align: center;
}

.empty-icon {
  width: 65px;
  height: 65px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: #eff6ff;
  color: #3b82f6;
  font-size: 37px;
}

.empty-card h3 {
  margin: 20px 0 8px;
  font-size: 18px;
}

.empty-card p,
.state-card p {
  color: #94a3b8;
  font-size: 13px;
}

.empty-card button {
  margin-top: 15px;
  padding: 10px 22px;
  border: none;
  border-radius: 8px;
  background: #2563eb;
  color: white;
  cursor: pointer;
}

.loader {
  width: 34px;
  height: 34px;
  border: 3px solid #e5edfa;
  border-top-color: #2563eb;
  border-radius: 50%;
  animation: spin .8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* 页脚 */
.search-footer {
  min-height: 75px;
  padding: 20px 30px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: white;
  border-top: 1px solid #edf0f5;
  color: #a1aabb;
  font-size: 12px;
}

.search-footer strong {
  color: #2563eb;
  letter-spacing: 1px;
}

/* 移动端适配 */
@media (max-width: 700px) {
  .main-content {
    padding: 22px 14px 45px;
  }

  .search-banner {
    padding: 28px 20px;
  }

  .search-banner h1 {
    font-size: 24px;
  }

  .product-card {
    flex-direction: column;
    gap: 16px;
    padding: 15px;
  }

  .product-image {
    width: 100%;
    height: 210px;
  }

  .product-title-row {
    align-items: flex-start;
    flex-direction: column;
  }

  .product-basic {
    flex-wrap: wrap;
    gap: 10px;
  }

  .product-data {
    flex-wrap: wrap;
    gap: 10px;
  }

  .product-price {
    font-size: 19px;
  }

  .search-footer {
    flex-direction: column;
    gap: 10px;
  }
}
</style>
