export interface Product {
  id: string
  name: string
  slug: string
  category: string
  description: string
  price: number
  salePrice?: number
  colours: string[]
  sizes: string[]
  occasion: string[]
  stock: number
  images?: string[]
  gradient: string
  isNew?: boolean
  isSale?: boolean
  tags: string[]
  rating?: number
  reviewCount?: number
  sizingChart?: Record<string, { chest: number; waist: number; hip: number; length: number }>
}

export interface CartItem {
  productId: string
  product: Product
  size: string
  colour: string
  quantity: number
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  products?: Product[]
  timestamp: Date
  isStreaming?: boolean
  image?: string
}

export interface ImageAttachment {
  base64: string
  mediaType: string
  preview: string
}

export interface Category {
  name: string
  slug: string
  count: number
  gradient: string
  textColour: string
}
