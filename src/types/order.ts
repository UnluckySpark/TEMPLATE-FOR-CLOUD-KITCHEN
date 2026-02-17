import type { CartItem } from './cart'

export type DeliveryType = 'home' | 'train'

export interface HomeDeliveryInfo {
  type: 'home'
  address: string
}

export interface TrainDeliveryInfo {
  type: 'train'
  trainNo: string
  seatNo: string
  coach: string
}

export type DeliveryInfo = HomeDeliveryInfo | TrainDeliveryInfo

export interface CustomerInfo {
  name: string
  phone: string
}

export interface OrderDetails {
  cartItems: CartItem[]
  customer: CustomerInfo
  delivery: DeliveryInfo
  specialInstructions?: string // Overall order notes
  createdAt: number
}

export interface WhatsAppOrderMessage {
  message: string
  link: string
}

export type OrderPlatform = 'whatsapp' | 'zomato' | 'swiggy' | 'railRestro'
