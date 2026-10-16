const roleRoutes = {
  USER: 'user',
  CUSTOMER: 'user',
  SELLER: 'seller',
  MERCHANT: 'seller',
  ADMIN: 'admin'
}

export async function login(credentials) {
  const response = await fetch('/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: credentials.username,
      password: credentials.password,
      captchaCode: credentials.captcha
    })
  })

  const result = await response.json().catch(() => null)
  const responseCode = Number(result?.code)

  if (!response.ok || (result?.code != null && responseCode !== 0 && responseCode !== 200)) {
    throw new Error(result?.message || '登录失败，请检查账号信息')
  }

  const data = result?.data ?? result
  const roleName = String(data?.role || '').toUpperCase().replace(/^ROLE_/, '')
  const role = roleRoutes[roleName]

  if (!role) {
    throw new Error('登录接口未返回有效的用户角色')
  }

  return { token: data.token ?? data.accessToken, role }
}
