
<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'

import {
  addCartItem,
  getCartItems
} from '../api/index.js'

const props = defineProps({
  robot: {
    type: Object,
    required: true
  }
})

const router = useRouter()

// 是否正在加入购物车
const adding = ref(false)

// 商品是否已经在购物车中
const isAdded = ref(false)

// 点击查看商品详情
function goDetail() {
  router.push({
    name: 'ProductDetail',
    params: {
      id: props.robot.id
    }
  })
}

// 同步当前商品的购物车状态
async function syncCartStatus() {
  try {
    const cartItems = await getCartItems()

    isAdded.value = cartItems.some(
      item =>
        Number(item.productId) === Number(props.robot.id)
    )
  } catch (error) {
    console.error('同步购物车状态失败：', error)
  }
}

// 加入购物车
async function handleAddCart() {
  if (adding.value) return

  adding.value = true

  try {
    await addCartItem(props.robot.id)

    // 重新查询购物车，确认商品状态
    await syncCartStatus()

    // 通知其他页面更新购物车状态
    window.dispatchEvent(new Event('cart-updated'))

    alert(`「${props.robot.productName}」已成功加入购物车！`)

  } catch (error) {
    console.error('加入购物车失败：', error)

    alert(error.message || '加入购物车失败，请稍后重试')

  } finally {
    adding.value = false
  }
}

// 页面加载时同步购物车状态
onMounted(() => {
  syncCartStatus()

  window.addEventListener(
    'cart-updated',
    syncCartStatus
  )
})

// 离开页面时移除监听
onUnmounted(() => {
  window.removeEventListener(
    'cart-updated',
    syncCartStatus
  )
})
</script>

<template>
  <article class="robot-card">

    <!-- 商品图片 -->
    <div class="robot-image">
      <img
        :src="robot.coverImage"
        :alt="robot.productName"
      />

      <!-- 加入购物车心形按钮 -->
      <button
        class="heart-btn"
        :class="{ 'is-added': isAdded }"
        :disabled="adding"
        @click.stop="handleAddCart"
        title="加入购物车"
      >
        {{
          adding
            ? '…'
            : isAdded
              ? '♥'
              : '♡'
        }}
      </button>
    </div>

    <!-- 商品信息 -->
    <div class="robot-content">
      <h3>{{ robot.productName }}</h3>

      <p>{{ robot.description }}</p>

      <div class="robot-bottom">
        <div class="price">
          ¥{{ robot.price }}
        </div>

        <button
          class="detail-btn"
          @click="goDetail"
        >
          查看详情 →
        </button>
      </div>
    </div>

  </article>
</template>

<style scoped>
.robot-card {
  position: relative;
}

.heart-btn {
  color: #666;
  transition: all 0.25s ease;
}

.heart-btn.is-added {
  color: #e53935;
}

.heart-btn:hover {
  transform: scale(1.15);
}

.heart-btn.is-added:hover {
  color: #c62828;
}

.heart-btn:disabled {
  cursor: not-allowed;
  opacity: 0.7;
}
</style>
