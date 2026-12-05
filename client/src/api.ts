const API_BASE = '/api'

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })

  if (!response.ok) {
    const error = await response.json().catch(() => null)
    throw new Error(
      Array.isArray(error?.message)
        ? error.message.join(', ')
        : error?.message || `Request failed: ${response.status}`,
    )
  }

  return response.json() as Promise<T>
}

export type ApiCategory = {
  id: string
  name: string
  description?: string | null
}

export type ApiProduct = {
  id: string
  name: string
  sku: string
  barcode?: string | null
  description?: string | null
  costPrice: string | number
  sellingPrice: string | number
  stockQuantity: number
  minStockLevel: number
  isActive: boolean
  categoryId: string
  category: ApiCategory
}

export type ApiSale = {
  id: string
  receiptNumber: string
  total: string | number
  paymentMethod: 'CASH' | 'MPESA' | 'CARD' | 'OTHER'
  createdAt: string
  items: {
    quantity: number
    productId: string
  }[]
}

export type ProductPayload = {
  name: string
  sku: string
  description?: string
  costPrice: number
  sellingPrice: number
  stockQuantity: number
  minStockLevel: number
  categoryId: string
}

export const api = {
  getCategories: () => request<ApiCategory[]>('/categories'),

  getProducts: () => request<ApiProduct[]>('/products'),

  getLowStockProducts: () => request<ApiProduct[]>('/products/low-stock'),

  getSales: () => request<ApiSale[]>('/sales'),

  createProduct: (data: ProductPayload) =>
    request<ApiProduct>('/products', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateProduct: (id: string, data: Partial<ProductPayload>) =>
    request<ApiProduct>(`/products/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  deleteProduct: (id: string) =>
    request(`/products/${id}`, { method: 'DELETE' }),

  restock: (data: {
    productId: string
    quantity: number
    note: string
    userId: string
  }) =>
    request('/stock-movements/restock', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  createSale: (data: {
    userId: string
    paymentMethod: 'CASH' | 'MPESA' | 'CARD' | 'OTHER'
    items: { productId: string; quantity: number }[]
  }) =>
    request<ApiSale>('/sales', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
}
