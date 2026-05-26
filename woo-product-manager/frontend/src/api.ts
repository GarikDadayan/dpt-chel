import axios from 'axios'
import { ProductsPayload, Product, ImportResultItem, ConnectionTestResult } from './types'

function getApiBaseUrl() {
  return import.meta.env.VITE_API_URL || '/api'
}

function getApiErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    const serverMessage = error.response?.data?.message || error.response?.data?.error
    if (Array.isArray(serverMessage)) {
      return serverMessage.join('; ')
    }
    if (serverMessage) {
      return String(serverMessage)
    }
    if (error.code === 'ECONNABORTED') {
      return 'Сервер не ответил вовремя'
    }
    if (!error.response) {
      return 'Не удалось подключиться к серверу. Проверьте, что backend запущен'
    }
  }

  return error instanceof Error ? error.message : 'Неизвестная ошибка'
}

const api = axios.create({
  baseURL: getApiBaseUrl(),
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

export async function testConnection(): Promise<ConnectionTestResult> {
  const response = await api.get('/products/test')
  return response.data
}

export async function importProducts(data: ProductsPayload): Promise<ImportResultItem[]> {
  const response = await api.post('/products/import', data)
  const raw = response.data.results || response.data
  return (Array.isArray(raw) ? raw : [raw]).map((item: any) => ({
    name: item.name,
    status: item.success ? 'success' : 'error',
    id: item.productId,
    error: item.error,
  }))
}

export async function importSingle(product: Product): Promise<ImportResultItem> {
  const response = await api.post('/products/single', product)
  return response.data
}

export { getApiErrorMessage }
