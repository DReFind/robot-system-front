
const roleRoutes = {
  USER: 'user',
  SALES: 'seller',
  ADMIN: 'admin'
}

export async function login(credentials) {
  const response = await fetch('/api/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      account: credentials.username,
      password: credentials.password
    })
  })

  const result = await response.json()

  // HTTP 请求失败
  if (!response.ok) {
    throw new Error(result?.message || '登录失败')
  }

  // 兼容后端 Result.success 返回 code=0 或 code=200
  if (
    result?.code != null &&
    ![0, 200].includes(Number(result.code))
  ) {
    throw new Error(result.message || '登录失败')
  }

  const data = result.data ?? result

  const roleName = String(data.role || '')
    .toUpperCase()
    .replace(/^ROLE_/, '')

  const role = roleRoutes[roleName]

  if (!role) {
    throw new Error('无法识别用户角色：' + data.role)
  }

  if (!data.token) {
    throw new Error('后端没有返回 Token')
  }

  return {
    token: data.token,
    role,
    user: {
      id: data.id,
      account: data.account,
      name: data.name,
      role: data.role
    }
  }
}
