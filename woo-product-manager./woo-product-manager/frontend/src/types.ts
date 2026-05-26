export interface ProductVariation {
  sku: string
  length: string
  price: string
}

export interface Product {
  name: string
  short_description: string
  description: string
  categories?: string[]
  images?: string[]
  attribute_name: string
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
