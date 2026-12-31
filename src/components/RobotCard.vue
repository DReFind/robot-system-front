
<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { addCartItem } from '../api/index.js'

const props = defineProps({
  robot: {
    type: Object,
    required: true
  }
})

const router = useRouter()
const adding = ref(false)
const isAdded = ref(false)

// 点击查看详情
function goDetail() {
  router.push({
    name: 'ProductDetail',
    params: {
      id: props.robot.id
    }
  })
}

// 加入购物车
async function handleAddCart() {
  if (adding.value) return

  adding.value = true

  try {
    await addCartItem(props.robot.id)
    isAdded.value = true

    alert(`「${props.robot.productName}」已成功加入购物车！`)

    // 通知 Navbar 更新购物车数量
    window.dispatchEvent(new Event('cart-updated'))
  } catch (error) {
    console.error('加入购物车失败：', error)
    alert(error.message || '加入购物车失败，请稍后重试')
  } finally {
    adding.value = false
  }
}

// 根据购物车数据同步心形状态
async function syncCartStatus() {
  try {
    const cartItems = await getCartItems()

    isAdded.value = cartItems.some(
      item => Number(item.productId) === Number(props.robot.id)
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

    await syncCartStatus()

    window.dispatchEvent(new Event('cart-updated'))

    alert(`「${props.robot.productName}」已成功加入购物车！`)
  } catch (error) {
    alert(error.message || '加入购物车失败')
  } finally {
    adding.value = false
  }
}

// 购物车发生变化时重新同步
onMounted(() => {
  syncCartStatus()
  window.addEventListener('cart-updated', syncCartStatus)
})

onUnmounted(() => {
  window.removeEventListener('cart-updated', syncCartStatus)
})
</script>

<template>
  <article class="robot-card">
    <div class="robot-image">
      <img :src="robot.coverImage" :alt="robot.productName" />

     <button
  class="heart-btn"
  :class="{ 'is-added': isAdded }"
  :disabled="adding"
  @click.stop="handleAddCart"
  title="加入购物车"
>
  {{ adding ? '…' : isAdded ? '♥' : '♡' }}
</button>
    </div>

    <div class="robot-content">
      <h3>{{ robot.productName }}</h3>

      <p>{{ robot.description }}</p>

      <div class="robot-bottom">
        <div class="price">
          ¥{{ robot.price }}
        </div>

        <button class="detail-btn" @click="goDetail">
          查看详情 →
        </button>
      </div>
    </div>
  </article>
</template>
<style scoped>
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
</style>
