
<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { getBanners } from '../api/index.js'

// 当前显示的轮播图下标
const currentIndex = ref(0)

// 后端返回的轮播图数据
const banners = ref([])

// 自动轮播定时器
let timer = null

// 获取轮播图
async function loadBanners() {
  try {
    const data = await getBanners()

    banners.value = data

    console.log('获取到的轮播图：', banners.value)
  } catch (error) {
    console.error('获取轮播图失败：', error)
    banners.value = []
  }
}

// 下一张
function nextSlide() {
  if (banners.value.length <= 1) return

  currentIndex.value =
    (currentIndex.value + 1) % banners.value.length
}

// 上一张
function prevSlide() {
  if (banners.value.length <= 1) return

  currentIndex.value =
    (currentIndex.value - 1 + banners.value.length) % banners.value.length
}

// 点击指示器切换
function goToSlide(index) {
  currentIndex.value = index
}

// 开始自动轮播
function startAutoPlay() {
  if (timer || banners.value.length <= 1) return

  timer = setInterval(() => {
    nextSlide()
  }, 5000)
}

// 停止自动轮播
function stopAutoPlay() {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
}

// 页面加载后获取轮播图
onMounted(async () => {
  await loadBanners()
  startAutoPlay()
})

// 组件销毁时清除定时器
onUnmounted(() => {
  stopAutoPlay()
})
</script>

<template>
  <section
    class="hero"
    @mouseenter="stopAutoPlay"
    @mouseleave="startAutoPlay"
  >

    <!-- 轮播图片 -->
    <div
      v-for="(banner, index) in banners"
      :key="banner.id"
      class="hero-slide"
      :class="{ active: currentIndex === index }"
      :style="{
        backgroundImage: `url(${banner.imageUrl})`
      }"
    >

      <!-- 黑色渐变遮罩 -->
      <div class="hero-overlay"></div>

      <!-- 内容 -->
      <div class="hero-content">

        <div class="hero-tag">
          INTELLIGENT ROBOT
        </div>

        <h1>
          探索智能机器人的未来
        </h1>

        <p>
          新一代智能机器人产品，为生活、商业与工业场景提供更加智能的解决方案。
        </p>

        <div class="hero-buttons">

          <button class="primary-btn">
            立即选购
            <span>→</span>
          </button>

          <button class="secondary-btn">
            了解更多
          </button>

        </div>

      </div>

    </div>

    <!-- 左箭头 -->
    <button
      v-if="banners.length > 1"
      class="hero-arrow hero-arrow-left"
      @click="prevSlide"
    >
      ‹
    </button>

    <!-- 右箭头 -->
    <button
      v-if="banners.length > 1"
      class="hero-arrow hero-arrow-right"
      @click="nextSlide"
    >
      ›
    </button>

    <!-- 底部指示器 -->
    <div
      v-if="banners.length > 1"
      class="hero-indicators"
    >
      <button
        v-for="(banner, index) in banners"
        :key="banner.id"
        :class="{ active: currentIndex === index }"
        @click="goToSlide(index)"
      ></button>
    </div>

    <!-- 没有轮播图时的提示 -->
    <div
      v-if="banners.length === 0"
      class="hero-content"
    >
      <h1>欢迎来到机器人产品商城</h1>
      <p>暂无轮播图，请稍后再试。</p>
    </div>

    <!-- 向下滚动 -->
    <div class="scroll-down">
      <span>SCROLL DOWN</span>
      <div class="scroll-line"></div>
    </div>

  </section>
</template>
