<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

function enterRole(role) {
  router.push(`/${role}`)
}
</script>

<template>
  <RouterView v-slot="{ Component }">
    <component :is="Component" @login-success="enterRole" />
  </RouterView>
</template>
