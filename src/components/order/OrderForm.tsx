/**
 * OrderForm Component
 * Customer details and delivery information form
 */

import { useState, useEffect, useRef } from 'react'
import { User, Phone, House, Train, ChatText, CheckCircle } from '@phosphor-icons/react'
import type { OrderDetails, CustomerInfo, DeliveryInfo } from '../../types/order'
import type { CartItem } from '../../types/cart'

interface OrderFormProps {
  /**
   * Cart items
   */
  cartItems: CartItem[]

  /**
   * Callback when form is submitted
   */
  onSubmit: (orderDetails: OrderDetails) => void

  /**
   * Additional CSS classes
   */
  className?: string
}

/**
 * Order form with customer and delivery details
 *
 * @example
 * ```tsx
 * <OrderForm
 *   cartItems={cart.items}
 *   onSubmit={(details) => console.log('Order submitted:', details)}
 * />
 * ```
 */
export function OrderForm({ cartItems, onSubmit, className = '' }: OrderFormProps) {
  const [deliveryType, setDeliveryType] = useState<'home' | 'train'>('home')

  // Customer details
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')

  // Home delivery
  const [homeAddress, setHomeAddress] = useState('')

  // Train delivery
  const [trainNo, setTrainNo] = useState('')
  const [seatNo, setSeatNo] = useState('')
  const [coach, setCoach] = useState('')

  // Special instructions
  const [specialInstructions, setSpecialInstructions] = useState('')

  // Use ref to avoid dependency issues with onSubmit
  const onSubmitRef = useRef(onSubmit)

  // Keep ref up to date
  useEffect(() => {
    onSubmitRef.current = onSubmit
  }, [onSubmit])

  // Update parent with form data whenever it changes
  useEffect(() => {
    const customer: CustomerInfo = {
      name: customerName.trim(),
      phone: customerPhone.trim(),
    }

    let delivery: DeliveryInfo
    if (deliveryType === 'home') {
      delivery = {
        type: 'home',
        address: homeAddress.trim(),
      }
    } else {
      delivery = {
        type: 'train',
        trainNo: trainNo.trim(),
        seatNo: seatNo.trim(),
        coach: coach.trim(),
      }
    }

    const orderDetails: OrderDetails = {
      cartItems,
      customer,
      delivery,
      specialInstructions: specialInstructions.trim() || undefined,
      createdAt: Date.now(),
    }

    onSubmitRef.current(orderDetails)
  }, [
    cartItems,
    customerName,
    customerPhone,
    deliveryType,
    homeAddress,
    trainNo,
    seatNo,
    coach,
    specialInstructions,
  ])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Form data is already being sent via useEffect above
    // This just prevents default form submission
  }

  return (
    <form onSubmit={handleSubmit} className={`space-y-8 ${className}`}>
      {/* Customer Details */}
      <div className="rounded-[2rem] border border-gray-100 bg-white p-8 shadow-card transition-shadow hover:shadow-lg">
        <h3 className="mb-6 text-xl font-display font-bold text-navy-900 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-coral-50 text-coral-600 shadow-sm">
             <User size={20} weight="fill" />
          </div>
          Customer Details
        </h3>

        <div className="space-y-6">
          {/* Name */}
          <div className="group relative">
            <div className="absolute top-1/2 -translate-y-1/2 left-5 text-gray-400 group-focus-within:text-coral-500 transition-colors z-10">
              <User size={20} weight="fill" />
            </div>
            <div className="relative">
              <input
                type="text"
                id="customer-name"
                name="customerName"
                value={customerName}
                onChange={e => setCustomerName(e.target.value)}
                placeholder=" "
                required
                className="peer w-full rounded-2xl border-2 border-gray-100 bg-gray-50/50 px-5 pl-14 pt-6 pb-2 text-navy-900 font-bold focus:border-coral-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-coral-500/10 transition-all placeholder-transparent"
              />
              <label 
                htmlFor="customer-name"
                className="absolute left-14 top-4 text-gray-400 text-sm font-bold uppercase tracking-wider transition-all duration-200 
                  peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-base peer-placeholder-shown:text-gray-500 peer-placeholder-shown:normal-case peer-placeholder-shown:font-medium peer-placeholder-shown:tracking-normal
                  peer-focus:top-3 peer-focus:-translate-y-1/2 peer-focus:text-xs peer-focus:font-bold peer-focus:text-coral-500 peer-focus:uppercase peer-focus:tracking-wider
                  peer-valid:top-3 peer-valid:-translate-y-1/2 peer-valid:text-xs peer-valid:font-bold peer-valid:text-coral-500 peer-valid:uppercase peer-valid:tracking-wider pointer-events-none"
              >
                Full Name
              </label>
              {customerName && <CheckCircle className="absolute right-4 top-1/2 -translate-y-1/2 text-emerald-500 animate-fade-in" size={20} weight="fill" />}
            </div>
          </div>

          {/* Phone */}
          <div className="group relative">
             <div className="absolute top-1/2 -translate-y-1/2 left-5 text-gray-400 group-focus-within:text-coral-500 transition-colors z-10">
              <Phone size={20} weight="fill" />
            </div>
            <div className="relative">
              <input
                type="tel"
                id="customer-phone"
                name="customerPhone"
                value={customerPhone}
                onChange={e => setCustomerPhone(e.target.value)}
                placeholder=" "
                pattern="[0-9]{10,15}"
                required
                className="peer w-full rounded-2xl border-2 border-gray-100 bg-gray-50/50 px-5 pl-14 pt-6 pb-2 text-navy-900 font-bold focus:border-coral-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-coral-500/10 transition-all placeholder-transparent"
              />
              <label 
                htmlFor="customer-phone"
                className="absolute left-14 top-4 text-gray-400 text-sm font-bold uppercase tracking-wider transition-all duration-200 
                  peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-base peer-placeholder-shown:text-gray-500 peer-placeholder-shown:normal-case peer-placeholder-shown:font-medium peer-placeholder-shown:tracking-normal
                  peer-focus:top-3 peer-focus:-translate-y-1/2 peer-focus:text-xs peer-focus:font-bold peer-focus:text-coral-500 peer-focus:uppercase peer-focus:tracking-wider
                  peer-valid:top-3 peer-valid:-translate-y-1/2 peer-valid:text-xs peer-valid:font-bold peer-valid:text-coral-500 peer-valid:uppercase peer-valid:tracking-wider pointer-events-none"
              >
                Phone Number
              </label>
              {customerPhone.length >= 10 && <CheckCircle className="absolute right-4 top-1/2 -translate-y-1/2 text-emerald-500 animate-fade-in" size={20} weight="fill" />}
            </div>
          </div>
        </div>
      </div>

      {/* Delivery Type Selector */}
      <div className="rounded-[2rem] border border-gray-100 bg-white p-8 shadow-card transition-shadow hover:shadow-lg">
        <h3 className="mb-6 text-xl font-display font-bold text-navy-900 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-coral-50 text-coral-600 shadow-sm">
             <House size={20} weight="fill" />
          </div>
          Delivery Method
        </h3>

        <div className="grid grid-cols-2 gap-4 mb-8">
          {/* Home Delivery */}
          <button
            type="button"
            onClick={() => setDeliveryType('home')}
            className={`group relative overflow-hidden flex flex-col items-center gap-3 rounded-2xl border-2 p-6 transition-all duration-300 ${
              deliveryType === 'home'
                ? 'border-navy-900 bg-navy-50/50 shadow-md'
                : 'border-gray-100 bg-white hover:border-gray-200 hover:bg-gray-50'
            }`}
          >
            <div className={`p-3 rounded-full transition-colors ${deliveryType === 'home' ? 'bg-navy-900 text-white' : 'bg-gray-100 text-gray-400 group-hover:bg-gray-200'}`}>
               <House size={24} weight={deliveryType === 'home' ? "fill" : "regular"} />
            </div>
            <span
              className={`font-bold tracking-wide ${
                deliveryType === 'home' ? 'text-navy-900' : 'text-gray-500'
              }`}
            >
              Home Delivery
            </span>
            {deliveryType === 'home' && (
               <div className="absolute top-3 right-3">
                 <CheckCircle size={20} weight="fill" className="text-navy-900" />
               </div>
            )}
          </button>

          {/* Train Delivery */}
          <button
            type="button"
            onClick={() => setDeliveryType('train')}
            className={`group relative overflow-hidden flex flex-col items-center gap-3 rounded-2xl border-2 p-6 transition-all duration-300 ${
              deliveryType === 'train'
                ? 'border-navy-900 bg-navy-50/50 shadow-md'
                : 'border-gray-100 bg-white hover:border-gray-200 hover:bg-gray-50'
            }`}
          >
            <div className={`p-3 rounded-full transition-colors ${deliveryType === 'train' ? 'bg-navy-900 text-white' : 'bg-gray-100 text-gray-400 group-hover:bg-gray-200'}`}>
               <Train size={24} weight={deliveryType === 'train' ? "fill" : "regular"} />
            </div>
            <span
              className={`font-bold tracking-wide ${
                deliveryType === 'train' ? 'text-navy-900' : 'text-gray-500'
              }`}
            >
              Train Delivery
            </span>
             {deliveryType === 'train' && (
               <div className="absolute top-3 right-3">
                 <CheckCircle size={20} weight="fill" className="text-navy-900" />
               </div>
            )}
          </button>
        </div>

        {/* Delivery Details Inputs */}
        <div className="space-y-6 animate-fade-in">
          {deliveryType === 'home' ? (
            /* Home Delivery Fields */
            <div className="group relative">
               <div className="absolute top-6 left-5 text-gray-400 group-focus-within:text-coral-500 transition-colors z-10">
                 <House size={20} weight="fill" />
               </div>
              <textarea
                id="home-address"
                name="homeAddress"
                value={homeAddress}
                onChange={e => setHomeAddress(e.target.value)}
                placeholder=" "
                rows={3}
                required
                className="peer w-full rounded-2xl border-2 border-gray-100 bg-gray-50/50 px-5 pl-14 pt-8 pb-3 text-navy-900 font-bold focus:border-coral-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-coral-500/10 transition-all placeholder-transparent resize-none leading-relaxed"
              />
              <label 
                htmlFor="home-address"
                className="absolute left-14 top-5 text-gray-400 text-sm font-bold uppercase tracking-wider transition-all duration-200 
                  peer-placeholder-shown:top-6 peer-placeholder-shown:text-base peer-placeholder-shown:text-gray-500 peer-placeholder-shown:normal-case peer-placeholder-shown:font-medium peer-placeholder-shown:tracking-normal
                  peer-focus:top-3 peer-focus:text-xs peer-focus:font-bold peer-focus:text-coral-500 peer-focus:uppercase peer-focus:tracking-wider
                  peer-valid:top-3 peer-valid:text-xs peer-valid:font-bold peer-valid:text-coral-500 peer-valid:uppercase peer-valid:tracking-wider pointer-events-none"
              >
                Delivery Address
              </label>
            </div>
          ) : (
            /* Train Delivery Fields */
            <div className="space-y-6">
              <div className="group relative">
                 <div className="absolute top-1/2 -translate-y-1/2 left-5 text-gray-400 group-focus-within:text-coral-500 transition-colors z-10">
                  <Train size={20} weight="fill" />
                </div>
                <div className="relative">
                  <input
                    type="text"
                    id="train-no"
                    name="trainNo"
                    value={trainNo}
                    onChange={e => setTrainNo(e.target.value)}
                    placeholder=" "
                    required
                    className="peer w-full rounded-2xl border-2 border-gray-100 bg-gray-50/50 px-5 pl-14 pt-6 pb-2 text-navy-900 font-bold focus:border-coral-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-coral-500/10 transition-all placeholder-transparent"
                  />
                   <label 
                    htmlFor="train-no"
                    className="absolute left-14 top-4 text-gray-400 text-sm font-bold uppercase tracking-wider transition-all duration-200 
                      peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-base peer-placeholder-shown:text-gray-500 peer-placeholder-shown:normal-case peer-placeholder-shown:font-medium peer-placeholder-shown:tracking-normal
                      peer-focus:top-3 peer-focus:-translate-y-1/2 peer-focus:text-xs peer-focus:font-bold peer-focus:text-coral-500 peer-focus:uppercase peer-focus:tracking-wider
                      peer-valid:top-3 peer-valid:-translate-y-1/2 peer-valid:text-xs peer-valid:font-bold peer-valid:text-coral-500 peer-valid:uppercase peer-valid:tracking-wider pointer-events-none"
                  >
                    Train Number
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="group relative">
                  <input
                    type="text"
                    id="seat-no"
                    name="seatNo"
                    value={seatNo}
                    onChange={e => setSeatNo(e.target.value)}
                    placeholder=" "
                    required
                    className="peer w-full rounded-2xl border-2 border-gray-100 bg-gray-50/50 px-5 pt-6 pb-2 text-navy-900 font-bold focus:border-coral-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-coral-500/10 transition-all placeholder-transparent"
                  />
                  <label htmlFor="seat-no" className="absolute left-5 top-4 text-gray-400 text-sm font-bold uppercase tracking-wider transition-all duration-200 
                      peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-base peer-placeholder-shown:text-gray-500 peer-placeholder-shown:normal-case peer-placeholder-shown:font-medium peer-placeholder-shown:tracking-normal
                      peer-focus:top-3 peer-focus:-translate-y-1/2 peer-focus:text-xs peer-focus:font-bold peer-focus:text-coral-500 peer-focus:uppercase peer-focus:tracking-wider
                      peer-valid:top-3 peer-valid:-translate-y-1/2 peer-valid:text-xs peer-valid:font-bold peer-valid:text-coral-500 peer-valid:uppercase peer-valid:tracking-wider pointer-events-none">
                    Seat Number
                  </label>
                </div>

                <div className="group relative">
                  <input
                    type="text"
                    id="coach"
                    name="coach"
                    value={coach}
                    onChange={e => setCoach(e.target.value)}
                    placeholder=" "
                    required
                    className="peer w-full rounded-2xl border-2 border-gray-100 bg-gray-50/50 px-5 pt-6 pb-2 text-navy-900 font-bold focus:border-coral-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-coral-500/10 transition-all placeholder-transparent"
                  />
                  <label htmlFor="coach" className="absolute left-5 top-4 text-gray-400 text-sm font-bold uppercase tracking-wider transition-all duration-200 
                      peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-base peer-placeholder-shown:text-gray-500 peer-placeholder-shown:normal-case peer-placeholder-shown:font-medium peer-placeholder-shown:tracking-normal
                      peer-focus:top-3 peer-focus:-translate-y-1/2 peer-focus:text-xs peer-focus:font-bold peer-focus:text-coral-500 peer-focus:uppercase peer-focus:tracking-wider
                      peer-valid:top-3 peer-valid:-translate-y-1/2 peer-valid:text-xs peer-valid:font-bold peer-valid:text-coral-500 peer-valid:uppercase peer-valid:tracking-wider pointer-events-none">
                    Coach
                  </label>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Special Instructions */}
      <div className="rounded-[2rem] border border-gray-100 bg-white p-8 shadow-card transition-shadow hover:shadow-lg group">
        <label
          htmlFor="special-instructions"
          className="mb-4 flex items-center justify-between text-xl font-display font-bold text-navy-900"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-coral-50 text-coral-600 shadow-sm">
               <ChatText size={20} weight="fill" />
            </div>
            <span>Special Instructions</span>
          </div>
          <span className="text-xs font-bold uppercase tracking-widest text-gray-400 bg-gray-50 px-3 py-1 rounded-full">Optional</span>
        </label>
        
        <div className="relative">
          <textarea
            id="special-instructions"
            name="specialInstructions"
            value={specialInstructions}
            onChange={e => setSpecialInstructions(e.target.value)}
            placeholder=" "
            rows={3}
            maxLength={200}
            className="peer w-full rounded-2xl border-2 border-gray-100 bg-gray-50/50 px-5 pt-8 pb-3 text-navy-900 font-medium focus:border-coral-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-coral-500/10 transition-all placeholder-transparent resize-none leading-relaxed"
          />
          <label 
            htmlFor="special-instructions"
            className="absolute left-5 top-5 text-gray-400 text-sm font-bold uppercase tracking-wider transition-all duration-200 
              peer-placeholder-shown:top-6 peer-placeholder-shown:text-base peer-placeholder-shown:text-gray-500 peer-placeholder-shown:normal-case peer-placeholder-shown:font-medium peer-placeholder-shown:tracking-normal
              peer-focus:top-3 peer-focus:text-xs peer-focus:font-bold peer-focus:text-coral-500 peer-focus:uppercase peer-focus:tracking-wider
              peer-valid:top-3 peer-valid:text-xs peer-valid:font-bold peer-valid:text-coral-500 peer-valid:uppercase peer-valid:tracking-wider pointer-events-none"
          >
            Any special requests?
          </label>
          <div className="absolute bottom-3 right-3 flex items-center gap-1.5 text-xs font-medium text-gray-400 bg-white/80 px-2 py-1 rounded-md backdrop-blur-sm">
             <ChatText size={14} />
            {specialInstructions.length}/200
          </div>
        </div>
      </div>

      {/* Hidden submit button (form submits via external button) */}
      <button type="submit" className="hidden">
        Submit
      </button>
    </form>
  )
}
