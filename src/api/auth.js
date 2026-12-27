
const roleRoutes = {
  USER: 'user',
  SALES: 'seller',
  ADMIN: 'admin'
}

// 将后端返回的中文角色名称转换成前端角色标识
const roleNameMap = {
  '用户': 'USER',
  '商家': 'SALES',
  '管理员': 'ADMIN'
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
    throw new Error(result?.msg || '登录失败')
  }

  // 后端 Result 中 code = 1 表示成功
  if (Number(result?.code) !== 1) {
    throw new Error(result?.msg || '账号或密码错误')
  }

  const data = result.data

  if (!data) {
    throw new Error('后端没有返回用户信息')
  }

  // 获取后端角色名称并转换成前端角色标识
  const roleName = roleNameMap[data.role_name]
  const role = roleRoutes[roleName]

  if (!role) {
    throw new Error('无法识别用户角色：' + data.role_name)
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
      role: roleName,
      roleName: data.role_name
    }
  }
}
