<script setup>
import { computed, reactive, ref, watch } from 'vue'
import {
  login as loginRequest,
  register as registerRequest
} from '../api/auth.js'

const props = defineProps({ mode: { type: String, default: 'login' } })
const emit = defineEmits(['login-success'])
const isRegister = computed(() => props.mode === 'register')
const login = reactive({
  username: '',
  password: ''
})

const register = reactive({
  account: '',
  username: '',
  password: '',
  confirmPassword: '',
  phone: '',
  email: '',
  registerType: 'USER'
})
const errors = reactive({})
const notice = ref('')
const submitting = ref(false)

watch(() => props.mode, () => { Object.keys(errors).forEach(key => delete errors[key]); notice.value = '' })

function clearError(field) { delete errors[field]; notice.value = '' }

// 用户名限制为4–20位；密码要求8–20位并同时包含字母和数字。
function validateUsername(value) {
  if (!value.trim()) return '请输入用户名'
  if (!/^[\u4e00-\u9fa5A-Za-z0-9_]{4,20}$/.test(value.trim())) return '用户名需为4–20位中文、字母、数字或下划线'
  return ''
}
function validatePassword(value) {
  if (!value) return '请输入密码'
  if (value.length < 6 || value.length > 20) return '密码长度需为6–20位'
  // if (!/[A-Za-z]/.test(value) || !/\d/.test(value)) return '密码需同时包含字母和数字'
  return ''
}

async function submitLogin() {
  Object.keys(errors).forEach(key => delete errors[key])
  notice.value = ''
  errors.username = validateUsername(login.username)
  errors.password = validatePassword(login.password)
  if (!errors.username) delete errors.username
  if (!errors.password) delete errors.password
  if (Object.keys(errors).length) return
  submitting.value = true
  try {
   const result = await loginRequest({
  username: login.username.trim(),
  password: login.password
})

sessionStorage.setItem('token', result.token)

sessionStorage.setItem(
  'userInfo',
  JSON.stringify(result.user)
)

emit('login-success', result.role)
  } catch (error) {
    notice.value = error.message || '登录失败，请稍后重试'
  } finally {
    submitting.value = false
  }
}

async function submitRegister() {
  Object.keys(errors).forEach(key => delete errors[key])
  notice.value = ''

  // 账号校验
  if (!register.account.trim()) {
    errors.account = '账号不能为空'
  } else if (
    register.account.length < 4 ||
    register.account.length > 20
  ) {
    errors.account = '账号长度必须在4到20位之间'
  }

  // 密码校验
  if (!register.password) {
    errors.password = '密码不能为空'
  } else if (
    register.password.length < 4 ||
    register.password.length > 20
  ) {
    errors.password = '密码长度必须在4到20位之间'
  }

  // 确认密码
  if (register.confirmPassword !== register.password) {
    errors.confirmPassword = '两次输入的密码不一致'
  }

  // 手机号
  if (!/^1[3-9]\d{9}$/.test(register.phone)) {
    errors.phone = '手机号格式不正确'
  }

  // 昵称
  if (!register.username.trim()) {
    errors.username = '昵称不能为空'
  } else if (register.username.length > 30) {
    errors.username = '昵称不能超过30个字符'
  }

  if (Object.keys(errors).length > 0) {
    return
  }

  submitting.value = true

  try {
    await registerRequest({
      account: register.account.trim(),
      password: register.password,
      confirmPassword: register.confirmPassword,
      phone: register.phone,
      email: register.email.trim(),
      registerType: register.registerType,
      username: register.username.trim()
    })

    notice.value = '注册成功，即将返回登录页面'

    setTimeout(() => {
      window.location.href = '/login'
    }, 1000)

  } catch (error) {
    notice.value = error.message || '注册失败'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <main class="auth-page">
    <RouterLink class="auth-home-link" to="/home"><span class="brand-mark">R</span><span>ROBOT <b>SHOP</b><small>智能机器人产品平台</small></span></RouterLink>
    <div class="auth-layout">
      <section class="auth-panel-wrap">
        <div class="auth-panel">
          <div class="panel-topline"><span>{{ isRegister ? '加入 Robot Shop' : '欢迎来到 Robot Shop' }}</span></div>
          <div class="auth-heading"><span class="auth-eyebrow">{{ isRegister ? 'CREATE YOUR ACCOUNT' : 'WELCOME BACK' }}</span><h2>{{ isRegister ? '创建账号' : '欢迎回来' }}</h2><p>{{ isRegister ? '填写以下信息，开启智能机器人购物体验。' : '登录账号，继续探索智能机器人的世界。' }}</p></div>

          <form v-if="!isRegister" class="auth-form" @submit.prevent="submitLogin" novalidate>
            <label class="field-label" for="login-username">账号</label>
            <div class="input-wrap" :class="{ invalid: errors.username }"><span class="field-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/></svg></span><input id="login-username" v-model="login.username" autocomplete="username" placeholder="请输入用户名或账号" @input="clearError('username')"><span v-if="login.username && !errors.username" class="valid-mark">✓</span></div><small v-if="errors.username" class="field-error">{{ errors.username }}</small>
            <div class="label-row"><label class="field-label" for="login-password">密码</label><a href="#" @click.prevent="notice = '找回密码功能暂未开放。'">忘记密码？</a></div>
            <div class="input-wrap" :class="{ invalid: errors.password }"><span class="field-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4.5" y="10" width="15" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v2"/></svg></span><input id="login-password" v-model="login.password" type="password" autocomplete="current-password" placeholder="请输入密码" @input="clearError('password')"></div><small v-if="errors.password" class="field-error">{{ errors.password }}</small>
        
            
            <button class="submit-button" type="submit" :disabled="submitting">{{ submitting ? '正在登录…' : '登 录' }} <span>→</span></button>
            <p class="switch-prompt">还没有账号？<RouterLink to="/register">立即注册</RouterLink></p>
          </form>

          <form v-else class="auth-form register-form" @submit.prevent="submitRegister" novalidate>
            <label class="field-label" for="register-username">用户名</label><div class="input-wrap" :class="{ invalid: errors.username }"><span class="field-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/></svg></span><input id="register-username" v-model="register.username" autocomplete="username" placeholder="4–20位中文、字母、数字或下划线" @input="clearError('username')"></div><small v-if="errors.username" class="field-error">{{ errors.username }}</small>
            <label class="field-label compact-label" for="register-password">密码</label><div class="input-wrap" :class="{ invalid: errors.password }"><span class="field-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4.5" y="10" width="15" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v2"/></svg></span><input id="register-password" v-model="register.password" type="password" autocomplete="new-password" placeholder="8–20位，需包含字母和数字" @input="clearError('password')"></div><small v-if="errors.password" class="field-error">{{ errors.password }}</small>
            <label class="field-label compact-label" for="register-confirm">确认密码</label><div class="input-wrap" :class="{ invalid: errors.confirmPassword }"><span class="field-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4.5" y="10" width="15" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v2"/></svg></span><input id="register-confirm" v-model="register.confirmPassword" type="password" autocomplete="new-password" placeholder="请再次输入密码" @input="clearError('confirmPassword')"></div><small v-if="errors.confirmPassword" class="field-error">{{ errors.confirmPassword }}</small>
            <div class="form-row"><div class="form-column"><label class="field-label compact-label" for="register-phone">手机号 <span>选填</span></label><div class="input-wrap" :class="{ invalid: errors.phone }"><input id="register-phone" v-model="register.phone" inputmode="tel" placeholder="手机号" @input="clearError('phone')"></div><small v-if="errors.phone" class="field-error">{{ errors.phone }}</small></div>
            <div class="form-column">
  <label class="field-label compact-label" for="register-role">
    账号类型
  </label>

  <div class="select-wrap compact-select">
    <select id="register-role" v-model="register.registerType">
      <option value="USER">普通用户</option>
      <option value="MERCHANT">商家</option>
    </select>
    <span class="select-chevron">⌄</span>
  </div>
</div></div>
            <label class="field-label compact-label" for="register-email">邮箱 <span>选填</span></label><div class="input-wrap" :class="{ invalid: errors.email }"><input id="register-email" v-model="register.email" type="email" autocomplete="email" placeholder="用于接收账号通知" @input="clearError('email')"></div><small v-if="errors.email" class="field-error">{{ errors.email }}</small>
           <!-- 用户账号 -->
            <label class="field-label">用户账号</label>
            <div class="input-wrap">
              <input
                v-model="register.account"
                placeholder="请输入4到20位账号"
              >
            </div>

            <!-- 用户昵称 -->
            <!-- <label class="field-label compact-label">用户昵称</label>
            <div class="input-wrap">
              <input
                v-model="register.username"
                placeholder="请输入昵称"
              >
            </div> -->
            
            <button class="submit-button" type="submit">创建账号 <span>→</span></button>
            <p class="switch-prompt">已经有账号？<RouterLink to="/login">返回登录</RouterLink></p>
          </form>
          <p v-if="notice" class="form-notice" role="status">{{ notice }}</p>
          <div class="panel-footer"><span>© 2026 ROBOT SHOP</span><span>智能机器人产品平台</span></div>
        </div>
      </section>
    </div>
  </main>
</template>

