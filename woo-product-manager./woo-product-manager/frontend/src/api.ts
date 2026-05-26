import axios from 'axios'
import { ProductsPayload, Product, ImportResultItem, ConnectionTestResult } from './types'

const api = axios.create({
  baseURL: 'http://localhost:3000',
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
