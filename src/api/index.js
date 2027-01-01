
// 获取轮播图
export async function getBanners() {
  const response = await fetch('/api/user/index/lunbo', {
    method: 'GET'
  })

  const result = await response.json()

  if (!response.ok || Number(result?.code) !== 1) {
    throw new Error(result?.msg || '获取轮播图失败')
  }

  return result.data || []
}

// 获取首页产品列表
export async function getIndexProducts() {
  const token = sessionStorage.getItem('token')

  if (!token) {
    throw new Error('未检测到登录信息，请重新登录')
  }

  const response = await fetch('/api/user/index/product', {
    method: 'GET',
    headers: {
      'Authorization': token
    }
  })

  const result = await response.json()

  if (response.status === 401) {
    throw new Error('登录已过期，请重新登录')
  }

  if (!response.ok || Number(result.code) !== 1) {
    throw new Error(result.msg || '获取首页产品失败')
  }

  return result.data || []
}

//查看商品详情
// 根据商品ID获取商品详情

export async function getProductDetail(id) {
  const token = sessionStorage.getItem('token')

  const response = await fetch(
    `/api/user/index/productDetail?id=${id}`,
    {
      method: 'GET',
      headers: {
        Authorization: token
      }
    }
  )

  const result = await response.json()

  if (!response.ok || Number(result.code) !== 1) {
    throw new Error(result.msg || '获取商品详情失败')
  }

  return result.data
}

/**
 * 搜索商品
 * @param {string} keyword 搜索关键词
 */
export async function searchProducts(keyword) {
  const token = sessionStorage.getItem('token')

  const response = await fetch(
    `/api/user/index/search?keyword=${encodeURIComponent(keyword)}`,
    {
      method: 'GET',
      headers: {
        Authorization: token
      }
    }
  )

  const result = await response.json()

  if (!response.ok) {
    throw new Error(result.msg || '搜索商品失败')
  }

  // 后端当前用 error 表示没有搜索到商品
  if (Number(result.code) !== 1) {
    if (result.msg === '搜索商品失败') {
      return []
    }

    throw new Error(result.msg || '搜索商品失败')
  }

  return result.data || []
}
// 添加商品到购物车
export async function addCartItem(productId) {
  const token = sessionStorage.getItem('token')

  if (!token) {
    throw new Error('请先登录')
  }

  const response = await fetch('/api/cartItem/add', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': token
    },
    body: JSON.stringify({
      productId: Number(productId),
      quantity: 1
    })
  })

  const result = await response.json()

  if (response.status === 401) {
    throw new Error('登录已过期，请重新登录')
  }

  if (!response.ok || Number(result.code) !== 1) {
    throw new Error(result.msg || '加入购物车失败')
  }

  return result.data
}
// 查询购物车
// 查询购物车
export async function getCartItems() {
  const token = sessionStorage.getItem('token')

  if (!token) {
    throw new Error('请先登录')
  }

  // 获取当前登录用户信息
  const userInfo = JSON.parse(
    sessionStorage.getItem('userInfo') || '{}'
  )

  const userId = userInfo.id

  if (!userId) {
    throw new Error('未获取到当前用户ID，请重新登录')
  }

  const response = await fetch(
    `/api/cartItem/select?userId=${userId}`,
    {
      method: 'GET',
      headers: {
        'Authorization': token
      }
    }
  )

  const result = await response.json()

  if (response.status === 401) {
    throw new Error('登录已过期，请重新登录')
  }

  if (!response.ok || Number(result.code) !== 1) {
    throw new Error(result.msg || '获取购物车失败')
  }

  return result.data || []
}
// 修改购物车
export async function updateCartItem(data) {
  const token = sessionStorage.getItem('token')

  if (!token) {
    throw new Error('请先登录')
  }

  const response = await fetch('/api/cartItem/update', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': token
    },
    body: JSON.stringify(data)
  })

  const result = await response.json()

  if (!response.ok || Number(result.code) !== 1) {
    throw new Error(result.msg || '修改购物车失败')
  }

  return result.data
}


// 删除购物车商品
export async function deleteCartItem(id) {
  const token = sessionStorage.getItem('token')

  if (!token) {
    throw new Error('请先登录')
  }

  const response = await fetch(
    `/api/cartItem/delete?id=${id}`,
    {
      method: 'POST',
      headers: {
        'Authorization': token
      }
    }
  )

  const result = await response.json()

  if (!response.ok || Number(result.code) !== 1) {
    throw new Error(result.msg || '删除购物车商品失败')
  }

  return result.data
}



// 获取机器人一级分类
export async function getProductCategories() {
  const token = sessionStorage.getItem('token')

  if (!token) {
    throw new Error('请先登录')
  }

  const response = await fetch('/api/user/productCategory/list', {
    method: 'GET',
    headers: {
      'Authorization': token
    }
  })

  const result = await response.json()

  if (response.status === 401) {
    throw new Error('登录已过期，请重新登录')
  }

  if (!response.ok || Number(result.code) !== 1) {
    throw new Error(result.msg || '获取产品分类失败')
  }

  return result.data || []
}