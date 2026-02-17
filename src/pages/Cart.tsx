/**
 * Cart Page
 * Shopping cart and checkout with order form
 */

import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useCart, useConfig } from '../context'
import { CartItem, EmptyCart } from '../components/cart/CartItem'
import { BillSummaryCard } from '../components/cart/BillBreakdown'
import { OrderForm } from '../components/order/OrderForm'
import { WhatsAppButton } from '../components/order/WhatsAppButton'
import { calculateBill } from '../utils/billCalculator'
import type { OrderDetails } from '../types/order'

export function Cart() {
  const navigate = useNavigate()
  const { cart, clearCart } = useCart()
  const { config } = useConfig()

  // Store order details from form
  const [orderDetails, setOrderDetails] = useState<OrderDetails | null>(null)

  const handleOrderSubmit = useCallback((details: OrderDetails) => {
    // Update order details when form changes
    setOrderDetails(details)
  }, [])

  const handleOrderSent = () => {
    // Order sent successfully via WhatsApp
    alert('Order sent! Please check WhatsApp to send the message.')
    clearCart()
    navigate('/')
  }

  // Show empty state if cart is empty
  if (cart.items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1920px]">
          <div className="mb-8">
            <h1 className="mb-2 text-3xl font-bold text-gray-900 sm:text-4xl">Shopping Cart</h1>
            <p className="text-gray-600">Review your order before checkout</p>
          </div>

          <EmptyCart onBrowseMenu={() => navigate('/menu')} />
        </div>
      </div>
    )
  }

  // Calculate bill for home delivery (default)
  const billBreakdown = calculateBill(cart.items, 'home', config)

  return (
    <div className="min-h-screen bg-gray-50/50 pb-24 pt-12 md:pt-8">
      <div className="mx-auto max-w-[1920px] px-4 sm:px-6 lg:px-8">
        {/* Header Section */}
        <div className="mb-10 flex flex-col md:flex-row md:items-end md:justify-between gap-2 border-b border-gray-200 pb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl font-display">
              Shopping Cart
            </h1>
            <p className="mt-1 text-base text-gray-500 font-medium">
              You have <span className="text-primary-900 font-bold">{cart.items.length}</span> delicious {cart.items.length === 1 ? 'item' : 'items'} ready for order
            </p>
          </div>
          <button
            onClick={() => navigate('/menu')}
            className="group flex items-center gap-2 text-sm font-bold text-gray-600 hover:text-primary-900 transition-colors"
          >
            <span>Add more items</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </button>
        </div>

        {/* 1. Your Items Section - Responsive Grid */}
        <section className="mb-16">
          <div className="flex items-center gap-3 mb-6">
             <div className="h-8 w-1.5 bg-primary-500 rounded-full" />
             <h2 className="text-2xl font-bold text-gray-900 font-display">Your Items</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 min-[1800px]:grid-cols-4 gap-6">
            {cart.items.map(item => (
              <CartItem key={item.id} item={item} showNotes className="h-full" />
            ))}
          </div>
        </section>

        {/* 2. Checkout Section - Split Grid */}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-3 items-start">
          {/* Left: Delivery Form */}
          <div className="lg:col-span-2 space-y-8">
            <div className="flex items-center gap-3">
               <div className="h-8 w-1.5 bg-primary-500 rounded-full" />
               <h2 className="text-2xl font-bold text-gray-900 font-display">Delivery Details</h2>
            </div>
            <OrderForm cartItems={cart.items} onSubmit={handleOrderSubmit} />
          </div>

          {/* Right: Order Summary (Sticky) */}
          <div className="lg:col-span-1">
            <div className="sticky top-[100px] space-y-6">
              <BillSummaryCard breakdown={billBreakdown} />

              <div className="space-y-3">
                <WhatsAppButton
                  order={
                    orderDetails || {
                      cartItems: cart.items,
                      customer: { name: '', phone: '' },
                      delivery: { type: 'home', address: '' },
                      createdAt: 0,
                    }
                  }
                  bill={billBreakdown}
                  businessName={config.business.name}
                  whatsappNumber={config.business.whatsappNumber}
                  text="Confirm & Order via WhatsApp"
                  fullWidth
                  onOrderSent={handleOrderSent}
                />

                <button
                  onClick={() => navigate('/menu')}
                  className="w-full rounded-2xl border border-gray-200 bg-white px-6 py-4 font-bold text-gray-500 transition-all hover:bg-gray-50 hover:text-gray-700 active:scale-95 shadow-sm"
                >
                  Continue Shopping
                </button>
              </div>
              
              {/* Trust Badge / Security Info */}
              <div className="text-center p-4 rounded-2xl bg-gray-100/50 border border-gray-200/50">
                 <p className="text-xs text-gray-400 font-medium leading-relaxed">
                    By clicking order, you'll be redirected to WhatsApp to confirm your details with our kitchen.
                 </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Cart
