const BASE = '/api'
const TOKEN_KEY = 'shop_admin_token'

// ---------- Token storage ----------
export const auth = {
  getToken() {
    try {
      return localStorage.getItem(TOKEN_KEY)
    } catch (_) {
      return null
    }
  },
  setToken(token) {
    try {
      if (token) localStorage.setItem(TOKEN_KEY, token)
      else localStorage.removeItem(TOKEN_KEY)
    } catch (_) {}
  },
  clear() {
    try {
      localStorage.removeItem(TOKEN_KEY)
    } catch (_) {}
  },
  isAuthed() {
    return Boolean(this.getToken())
  },
}

async function request(path, options = {}) {
  const { auth: needAuth = false, headers = {}, raw = false, body, ...rest } = options
  const finalHeaders = { ...headers }

  if (body !== undefined && !(body instanceof FormData)) {
    finalHeaders['Content-Type'] = finalHeaders['Content-Type'] || 'application/json'
  }
  if (needAuth) {
    const token = auth.getToken()
    if (token) finalHeaders['Authorization'] = `Bearer ${token}`
  }

  const res = await fetch(BASE + path, {
    headers: finalHeaders,
    body,
    ...rest,
  })

  if (res.status === 401 && needAuth) {
    auth.clear()
  }

  if (!res.ok) {
    let message = 'Ошибка запроса'
    try {
      const data = await res.json()
      message = data.detail || message
    } catch (_) {}
    const err = new Error(message)
    err.status = res.status
    throw err
  }

  if (res.status === 204) return null
  if (raw) return res
  return res.json()
}

// ---------- Public API ----------
export const api = {
  listProducts: (params = {}) => {
    const qs = new URLSearchParams()
    Object.entries(params).forEach(([k, v]) => {
      if (v) qs.append(k, v)
    })
    const suffix = qs.toString() ? `?${qs}` : ''
    return request(`/products${suffix}`)
  },
  getProduct: (slug) => request(`/products/${slug}`),
  listCategories: () => request('/categories'),
  createOrder: (payload) =>
    request('/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
}

// ---------- Admin API ----------
export const adminApi = {
  login: async (login, password) => {
    const res = await request('/admin/login', {
      method: 'POST',
      body: JSON.stringify({ login, password }),
    })
    auth.setToken(res.token)
    return res
  },
  logout: async () => {
    try {
      await request('/admin/logout', { method: 'POST', auth: true })
    } catch (_) {}
    auth.clear()
  },
  me: () => request('/admin/me', { auth: true }),

  stats: () => request('/admin/stats', { auth: true }),

  // products
  listProducts: (params = {}) => {
    const qs = new URLSearchParams()
    Object.entries(params).forEach(([k, v]) => {
      if (v) qs.append(k, v)
    })
    const suffix = qs.toString() ? `?${qs}` : ''
    return request(`/admin/products${suffix}`, { auth: true })
  },
  getProduct: (id) => request(`/admin/products/${id}`, { auth: true }),
  createProduct: (data) =>
    request('/admin/products', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(data),
    }),
  updateProduct: (id, data) =>
    request(`/admin/products/${id}`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    }),
  duplicateProduct: (id) =>
    request(`/admin/products/${id}/duplicate`, {
      method: 'POST',
      auth: true,
    }),
  deleteProduct: (id) =>
    request(`/admin/products/${id}`, {
      method: 'DELETE',
      auth: true,
    }),
  uploadImage: (file) => {
    const fd = new FormData()
    fd.append('file', file)
    return request('/admin/upload', {
      method: 'POST',
      auth: true,
      body: fd,
    })
  },

  // categories
  listCategoryStats: () => request('/admin/categories', { auth: true }),
  renameCategory: (oldName, newName) =>
    request('/admin/categories/rename', {
      method: 'PUT',
      auth: true,
      body: JSON.stringify({ old: oldName, new: newName }),
    }),

  // orders
  listOrders: (params = {}) => {
    const qs = new URLSearchParams()
    Object.entries(params).forEach(([k, v]) => {
      if (v) qs.append(k, v)
    })
    const suffix = qs.toString() ? `?${qs}` : ''
    return request(`/admin/orders${suffix}`, { auth: true })
  },
  updateOrderStatus: (id, status) =>
    request(`/admin/orders/${id}/status`, {
      method: 'PATCH',
      auth: true,
      body: JSON.stringify({ status }),
    }),
}
