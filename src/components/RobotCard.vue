<script setup>
import { useRouter } from 'vue-router'

const props = defineProps({
  robot: {
    type: Object,
    required: true
  }
})

const router = useRouter()

// 点击查看详情，跳转到商品详情页面
function goDetail() {
  router.push({
    name: 'ProductDetail',
    params: {
      id: props.robot.id
    }
  })
}
</script>

<template>
  <article class="robot-card">
    <div class="robot-image">
      <img :src="robot.coverImage" :alt="robot.productName" />

      <button class="heart-btn" @click.stop="handleAddCart(product)" title="加入购物车">
        ♡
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
