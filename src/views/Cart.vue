
<template>
  <div class="cart-page">
    <div class="cart-container">

      <!-- 页面标题：左侧购物车，右侧返回首页 -->
      <div class="page-title">
        <h2>我的购物车</h2>

        <button
          class="back-home-btn"
          @click="$router.push('/UserHome')"
        >
          ← 返回首页
        </button>
      </div>

      <!-- 加载状态 -->
      <div v-if="loading" class="empty-tip">
        正在加载购物车...
      </div>

      <!-- 空购物车 -->
      <div v-else-if="cartItems.length === 0" class="empty-tip">
        购物车还是空的，快去挑选商品吧！
      </div>

      <!-- 购物车商品 -->
      <template v-else>

        <!-- 商品列表表头 -->
        <div class="cart-header">
          <label>
            <input
              type="checkbox"
              :checked="isAllSelected"
              @change="toggleAll"
            />
            全选
          </label>

          <span>商品信息</span>
          <span>单价</span>
          <span>数量</span>
          <span>小计</span>
          <span>操作</span>
        </div>

        <!-- 商品列表 -->
        <div
          v-for="item in cartItems"
          :key="item.cartId"
          class="cart-item"
        >
          <input
            type="checkbox"
            :checked="Number(item.selected) === 1"
            @change="toggleSelect(item)"
          />

          <div class="product-info">
            <img
              :src="item.coverImage"
              alt="商品图片"
              class="product-image"
            />

            <div>
              <div class="product-name">
                {{ item.productName }}
              </div>

              <div class="product-detail">
                {{ item.brand }} {{ item.model }}
              </div>
            </div>
          </div>

          <span class="price">
            ¥{{ formatPrice(item.price) }}
          </span>

          <!-- 数量修改 -->
          <div class="quantity-control">
            <button
              @click="changeQuantity(item, -1)"
              :disabled="item.quantity <= 1"
            >
              −
            </button>

            <span>{{ item.quantity }}</span>

            <button
              @click="changeQuantity(item, 1)"
              :disabled="item.quantity >= item.stock"
            >
              +
            </button>
          </div>

          <!-- 商品小计 -->
          <span class="subtotal">
            ¥{{ calculateSubtotal(item) }}
          </span>

          <!-- 删除 -->
          <button
            class="delete-btn"
            @click="removeItem(item)"
          >
            删除
          </button>
        </div>

        <!-- 底部结算区域 -->
        <div class="cart-footer">
          <label>
            <input
              type="checkbox"
              :checked="isAllSelected"
              @change="toggleAll"
            />
            全选
          </label>

          <span>
            已选 {{ selectedCount }} 件商品
          </span>

          <div class="total-price">
            合计：
            <strong>¥{{ totalPrice }}</strong>
          </div>

          <button class="checkout-btn" disabled>
            去结算
          </button>
        </div>

      </template>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

import {
  getCartItems,
  updateCartItem,
  deleteCartItem
} from '../api/index.js'

const cartItems = ref([])
const loading = ref(false)

// 查询购物车
async function loadCart() {
  loading.value = true

  try {
    const result = await getCartItems()

    console.log('购物车查询结果：', result)

    cartItems.value = result
  } catch (error) {
    console.error('购物车查询失败：', error)
    alert(error.message || '获取购物车失败')
  } finally {
    loading.value = false
  }
}

// 统一修改购物车
async function saveItem(item, quantity, selected) {
  try {
    await updateCartItem({
      cartId: item.cartId,
      productId: item.productId,
      quantity: quantity,
      selected: selected,
      defFlag: 1
    })

    item.quantity = quantity
    item.selected = selected

  } catch (error) {
    alert(error.message || '修改失败')
    await loadCart()
  }
}

// 修改商品数量
async function changeQuantity(item, amount) {
  const newQuantity = item.quantity + amount

  if (newQuantity < 1 || newQuantity > item.stock) {
    return
  }

  await saveItem(
    item,
    newQuantity,
    Number(item.selected)
  )
}

// 勾选单个商品
async function toggleSelect(item) {
  const newSelected =
    Number(item.selected) === 1 ? 0 : 1

  await saveItem(
    item,
    item.quantity,
    newSelected
  )
}

// 判断是否全部选中
const isAllSelected = computed(() => {
  return cartItems.value.length > 0 &&
    cartItems.value.every(
      item => Number(item.selected) === 1
    )
})

// 全选或取消全选
async function toggleAll(event) {
  const selected = event.target.checked ? 1 : 0

  for (const item of cartItems.value) {
    if (Number(item.selected) !== selected) {
      await saveItem(
        item,
        item.quantity,
        selected
      )
    }
  }
}

// 删除购物车商品
async function removeItem(item) {
  if (!confirm('确定要删除这件商品吗？')) {
    return
  }

  try {
    await deleteCartItem(item.cartId)

    cartItems.value = cartItems.value.filter(
      cart => cart.cartId !== item.cartId
    )

    // 通知首页、搜索页更新心形状态和购物车数量
    window.dispatchEvent(new Event('cart-updated'))

  } catch (error) {
    alert(error.message || '删除失败')
  }
}

// 已选商品数量
const selectedCount = computed(() => {
  return cartItems.value
    .filter(item => Number(item.selected) === 1)
    .reduce(
      (sum, item) => sum + Number(item.quantity),
      0
    )
})

// 计算商品小计
function calculateSubtotal(item) {
  return (
    Number(item.price) * Number(item.quantity)
  ).toFixed(2)
}

// 计算选中商品总金额
const totalPrice = computed(() => {
  return cartItems.value
    .filter(item => Number(item.selected) === 1)
    .reduce((sum, item) => {
      return sum +
        Number(item.price) * Number(item.quantity)
    }, 0)
    .toFixed(2)
})

// 格式化价格
function formatPrice(price) {
  return Number(price || 0).toFixed(2)
}

// 页面加载时查询购物车
onMounted(() => {
  loadCart()
})
</script>

<style scoped>

/* 页面整体 */
.cart-page {
  min-height: 80vh;
  padding: 40px 6%;
  background: #f7f8fa;
}

/* 内容容器 */
.cart-container {
  max-width: 1200px;
  margin: 0 auto;
}

/* 页面顶部标题区域 */
.page-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  margin-bottom: 28px;
}

/* 购物车标题 */
.page-title h2 {
  margin: 0;
  color: #222;
  font-size: 24px;
  font-weight: 600;
}

/* 返回首页按钮 */
.back-home-btn {
  padding: 9px 18px;
  border: 1px solid #2563eb;
  border-radius: 6px;
  background: white;
  color: #2563eb;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
  white-space: nowrap;
}

.back-home-btn:hover {
  background: #2563eb;
  color: white;
}

/* 商品列表表头和商品行 */
.cart-header,
.cart-item {
  display: grid;
  grid-template-columns: 70px 2fr 1fr 1.2fr 1fr 80px;
  align-items: center;
  gap: 15px;
  padding: 20px;
  background: white;
  border-bottom: 1px solid #eee;
}

/* 商品列表表头 */
.cart-header {
  color: #666;
  font-size: 14px;
}

/* 商品行 */
.cart-item {
  min-height: 110px;
}

/* 商品信息 */
.product-info {
  display: flex;
  align-items: center;
  gap: 15px;
}

/* 商品图片 */
.product-image {
  width: 75px;
  height: 75px;
  object-fit: contain;
  border-radius: 6px;
}

/* 商品名称 */
.product-name {
  font-weight: 600;
  margin-bottom: 8px;
}

/* 商品品牌和型号 */
.product-detail {
  color: #999;
  font-size: 13px;
}

/* 商品价格 */
.price {
  color: #555;
}

/* 数量控制 */
.quantity-control {
  display: flex;
  align-items: center;
  gap: 12px;
}

.quantity-control button {
  width: 28px;
  height: 28px;
  border: 1px solid #ddd;
  background: white;
  cursor: pointer;
}

.quantity-control button:disabled {
  cursor: not-allowed;
  color: #bbb;
}

/* 小计和总价 */
.subtotal,
.total-price strong {
  color: #e65b50;
  font-weight: 600;
}

/* 删除按钮 */
.delete-btn {
  border: none;
  background: none;
  color: #999;
  cursor: pointer;
}

.delete-btn:hover {
  color: #e65b50;
}

/* 底部结算区域 */
.cart-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 30px;
  padding: 25px;
  background: white;
}

/* 总金额 */
.total-price {
  font-size: 17px;
}

.total-price strong {
  font-size: 23px;
}

/* 结算按钮 */
.checkout-btn {
  padding: 12px 32px;
  border: none;
  border-radius: 5px;
  background: #ccc;
  color: white;
  cursor: not-allowed;
}

/* 空购物车提示 */
.empty-tip {
  padding: 80px 20px;
  background: white;
  text-align: center;
  color: #999;
}

/* 小屏幕适配 */
@media (max-width: 768px) {
  .cart-page {
    padding: 24px 4%;
  }

  .page-title h2 {
    font-size: 20px;
  }

  .cart-header,
  .cart-item {
    min-width: 850px;
  }

  .cart-container {
    overflow-x: auto;
  }
}

</style>
