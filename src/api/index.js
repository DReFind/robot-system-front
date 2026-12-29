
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
