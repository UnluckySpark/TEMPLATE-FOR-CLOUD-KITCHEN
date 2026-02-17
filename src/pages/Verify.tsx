/**
 * Order Verification Page
 * Displays tamper-proof order details from database
 */

import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { CheckCircle, XCircle, Clock, Phone } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { formatCurrencyShort } from '../utils/billCalculator'
import { LoadingSpinner } from '../components/common'
import type { CartItem } from '../types/cart'

interface OrderData {
  id: string
  order_id: string
  created_at: string
  customer_name: string
  customer_phone: string
  items: CartItem[]
  subtotal: number
  delivery_charge: number
  delivery_waived: boolean
  total: number
  delivery_type: 'home' | 'train'
  delivery_address?: string
  train_no?: string
  seat_no?: string
  coach?: string
  special_instructions?: string
  business_name: string
  status: string
}

export default function Verify() {
  const { orderId } = useParams<{ orderId: string }>()
  const navigate = useNavigate()
  const [order, setOrder] = useState<OrderData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchOrder() {
      if (!orderId) {
        setError('Invalid order ID')
        setLoading(false)
        return
      }

      if (!supabase) {
        setError('Order verification is not configured. Please contact support.')
        setLoading(false)
        return
      }

      try {
        const { data, error: fetchError } = await supabase
          .from('orders')
          .select('*')
          .eq('order_id', orderId)
          .single()

        if (fetchError) {
          console.error('Supabase fetch error:', fetchError)
          setError('Order not found')
          setLoading(false)
          return
        }

        setOrder(data as OrderData)
        setLoading(false)
      } catch (err) {
        console.error('Unexpected error:', err)
        setError('Failed to load order')
        setLoading(false)
      }
    }

    fetchOrder()
  }, [orderId])

  if (loading) {
    return <LoadingSpinner fullScreen />
  }

  if (error || !order) {
    const isExpired = error === 'Order not found'

    return (
      <div className="container mx-auto max-w-2xl px-4 py-16">
        <div className={`rounded-2xl p-8 text-center border ${
          isExpired
            ? 'bg-orange-50 border-orange-100'
            : 'bg-red-50 border-red-100'
        }`}>
          {isExpired ? (
            <Clock className="mx-auto mb-4 h-16 w-16 text-orange-500" />
          ) : (
            <XCircle className="mx-auto mb-4 h-16 w-16 text-red-500" />
          )}

          <h1 className={`mb-2 font-display text-2xl font-bold ${
            isExpired ? 'text-orange-900' : 'text-red-900'
          }`}>
            {isExpired ? 'Order Link Expired' : 'Order Not Found'}
          </h1>

          <p className={`mb-4 ${isExpired ? 'text-orange-700' : 'text-red-700'}`}>
            {isExpired
              ? 'This order link has expired. Order records are only kept for 7 days.'
              : error || 'The order you are looking for does not exist.'
            }
          </p>

          {isExpired && (
            <div className="mb-6 rounded-lg bg-orange-100 border border-orange-200 p-4">
              <p className="text-sm text-orange-800">
                <span className="font-bold">Need help?</span> Contact us on WhatsApp if you have questions about your order.
              </p>
            </div>
          )}

          <button
            onClick={() => navigate('/')}
            className={`rounded-xl px-6 py-3 font-bold text-white transition-all ${
              isExpired
                ? 'bg-orange-600 hover:bg-orange-700'
                : 'bg-red-600 hover:bg-red-700'
            }`}
          >
            Go to Home
          </button>
        </div>
      </div>
    )
  }

  const orderDate = new Date(order.created_at)

  // Calculate time since order was placed
  const hoursSinceOrder = (Date.now() - new Date(order.created_at).getTime()) / (1000 * 60 * 60)
  const isOrderOld = hoursSinceOrder > 1.5

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">
      {/* Header */}
      <div className="mb-8 text-center">
        {!isOrderOld && (
          <div className="mb-4 inline-flex items-center justify-center rounded-full bg-green-100 p-4">
            <CheckCircle className="h-12 w-12 text-green-600" />
          </div>
        )}
        <h1 className="mb-2 font-display text-3xl font-bold text-navy-900">
          {isOrderOld ? 'Order Details' : 'Order Accepted'}
        </h1>
        <p className="text-navy-600">Order ID: <span className="font-mono font-bold">{order.order_id}</span></p>
        <p className="text-sm text-navy-500">
          Placed on {orderDate.toLocaleDateString()} at {orderDate.toLocaleTimeString()}
        </p>
      </div>

      {/* Order Details Card */}
      <div className="mb-6 rounded-2xl bg-white p-6 shadow-lg border border-gray-100">
        {/* Customer Info */}
        <div className="mb-6 border-b border-gray-100 pb-6">
          <h2 className="mb-4 font-display text-xl font-bold text-navy-900">
            Customer Details
          </h2>
          <div className="space-y-2">
            <p className="text-navy-800"><span className="font-bold">Name:</span> {order.customer_name}</p>
            <p className="flex items-center gap-2 text-navy-800">
              <Phone className="h-4 w-4 text-coral-500" />
              <span className="font-bold">Phone:</span> {order.customer_phone}
            </p>
          </div>
        </div>

        {/* Order Items */}
        <div className="mb-6 border-b border-gray-100 pb-6">
          <h2 className="mb-4 font-display text-xl font-bold text-navy-900">
            Order Items
          </h2>
          <div className="space-y-3">
            {order.items.map((item, index) => (
              <div key={index} className="flex justify-between rounded-lg bg-cream-50 p-4">
                <div className="flex-1">
                  <p className="font-bold text-navy-900">{item.quantity}x {item.name}</p>
                  {item.specialNotes && (
                    <p className="mt-1 text-sm italic text-navy-600">Note: {item.specialNotes}</p>
                  )}
                  <p className="mt-1 text-sm text-navy-600">{formatCurrencyShort(item.price)} each</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-coral-600">{formatCurrencyShort(item.price * item.quantity)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bill Summary */}
        <div className="mb-6 border-b border-gray-100 pb-6">
          <h2 className="mb-4 font-display text-xl font-bold text-navy-900">Bill Summary</h2>
          <div className="space-y-2">
            <div className="flex justify-between text-navy-800">
              <span>Subtotal:</span>
              <span>{formatCurrencyShort(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-navy-800">
              <span>Delivery Charge:</span>
              {order.delivery_waived ? (
                order.delivery_charge > 0 ? (
                  <span className="font-bold text-green-600">FREE! (Saved {formatCurrencyShort(order.delivery_charge)})</span>
                ) : (
                  <span className="font-bold text-green-600">FREE</span>
                )
              ) : (
                <span>{formatCurrencyShort(order.delivery_charge)}</span>
              )}
            </div>
            <div className="flex justify-between border-t-2 border-navy-900 pt-2 text-lg font-bold text-navy-900">
              <span>Total:</span>
              <span>{formatCurrencyShort(order.total)}</span>
            </div>
            <p className="text-sm italic text-navy-600">All prices include taxes</p>
          </div>
        </div>

        {/* Delivery Details */}
        <div className="mb-6 border-b border-gray-100 pb-6">
          <h2 className="mb-4 font-display text-xl font-bold text-navy-900">
            Delivery Details
          </h2>
          <div className="space-y-2">
            <p className="text-navy-800">
              <span className="font-bold">Type:</span>{' '}
              {order.delivery_type === 'home' ? 'Home Delivery' : 'Train Delivery'}
            </p>
            {order.delivery_type === 'home' && order.delivery_address && (
              <p className="text-navy-800"><span className="font-bold">Address:</span> {order.delivery_address}</p>
            )}
            {order.delivery_type === 'train' && (
              <>
                <p className="text-navy-800"><span className="font-bold">Train No:</span> {order.train_no}</p>
                <p className="text-navy-800">
                  <span className="font-bold">Seat:</span> {order.seat_no}, <span className="font-bold">Coach:</span> {order.coach}
                </p>
              </>
            )}
          </div>
        </div>

        {/* Special Instructions */}
        {order.special_instructions && (
          <div>
            <h2 className="mb-4 font-display text-xl font-bold text-navy-900">Special Instructions</h2>
            <p className="rounded-lg bg-cream-50 p-4 text-navy-800">{order.special_instructions}</p>
          </div>
        )}
      </div>

      {/* Important Notice */}
      <div className="mb-6 rounded-lg bg-yellow-50 border border-yellow-100 p-4 text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Clock className="h-4 w-4 text-yellow-600" />
          <p className="text-sm font-bold text-yellow-900">Order Record Retention</p>
        </div>
        <p className="text-xs text-yellow-700">
          This order link will expire after 7 days. Please save any important details now.
        </p>
      </div>

      {/* Footer */}
      <div className="text-center">
        <button
          onClick={() => navigate('/')}
          className="rounded-xl bg-navy-900 px-8 py-3 font-bold text-white transition-all hover:bg-navy-800"
        >
          Back to Home
        </button>
      </div>

      {/* Contact Notice */}
      <div className="mt-8 rounded-lg bg-blue-50 border border-blue-100 p-4 text-center">
        <p className="text-sm text-blue-800">
          <span className="font-bold">Need Help?</span> To change or know the status of your order, please contact us on WhatsApp.
        </p>
      </div>
    </div>
  )
}
