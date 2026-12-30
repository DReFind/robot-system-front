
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
 * 用户注册
 */
