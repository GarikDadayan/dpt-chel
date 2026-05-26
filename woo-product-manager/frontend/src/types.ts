export interface ProductVariation {
  sku?: string
  regular_price?: string
  price_cny?: string
  attributes?: Array<{ name: string; option: string }>
  meta_data?: Array<{ key: string; value: string }>
}

export interface Product {
  name: string
  type?: string
  regular_price?: string
  price_cny?: string
  short_description: string
  description: string
  categories?: Array<{ name: string }>
  images?: string[]
  attributes?: Array<{ name: string; variation?: boolean; options: string[] }>
  variations: ProductVariation[]
}

export interface ProductsPayload {
  products: Product[]
}

export interface ImportResultItem {
  name?: string
  status: 'success' | 'error'
  id?: number
  message?: string
  error?: string
}

export interface ConnectionTestResult {
  success: boolean
  message?: string
}
