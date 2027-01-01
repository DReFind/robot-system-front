import { createRouter, createWebHistory } from 'vue-router'
import AuthPage from '../components/AuthPage.vue'
import RoleDashboard from '../views/RoleDashboard.vue'
import UserHome from '../views/UserHome.vue'
import ProductDetail from '../views/ProductDetail.vue'
import ProductSearch from '../views/ProductSearch.vue'
import ProductCategory from '../views/ProductCategory.vue'

const routes = [
  { path: '/', redirect: '/login' },
  { path: '/login', name: 'login', component: AuthPage, props: { mode: 'login' } },
  { path: '/register', name: 'register', component: AuthPage, props: { mode: 'register' } },
  { path: '/UserHome', name: 'UserHome', component: UserHome },
  { path: '/user', name: 'user-home', component: RoleDashboard, props: { role: 'user' } },
  { path: '/seller', name: 'seller-home', component: RoleDashboard, props: { role: 'seller' } },
  { path: '/admin', name: 'admin-home', component: RoleDashboard, props: { role: 'admin' } },
  
  {
  path: '/product/category',
  name: 'ProductCategory',
  component: ProductCategory
},
  {
  path: '/cart',
  name: 'Cart',
  component: () => import('../views/Cart.vue')
},
  {
  path: '/product/search',
  name: 'ProductSearch',
  component: ProductSearch
  },
  { path: '/:pathMatch(.*)*', redirect: '/login' },
  {
  path: '/product/:id',
  name: 'ProductDetail',
  component: ProductDetail
  }


]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  }
})

export default router
