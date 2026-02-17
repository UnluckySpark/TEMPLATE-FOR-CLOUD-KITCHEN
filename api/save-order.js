/**
 * Vercel Serverless Function: Save Order to Supabase
 * Saves order with unique ID for tamper-proof verification
 */

import { createClient } from '@supabase/supabase-js'

export const config = {
  runtime: 'nodejs',
  maxDuration: 10,
}

export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    // Get Supabase credentials
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    if (!supabaseUrl || !supabaseKey) {
      console.error('Missing Supabase credentials')
      return res.status(500).json({
        error: 'Configuration error',
        message: 'Database not configured',
      })
    }

    // Create Supabase client
    const supabase = createClient(supabaseUrl, supabaseKey)

    // Parse request body
    const { order, bill, businessName } = req.body

    // Validate required fields
    if (!order || !order.cartItems || !order.customer || !order.delivery) {
      return res.status(400).json({
        error: 'Invalid request',
        message: 'Missing required order fields',
      })
    }

    if (!bill || typeof bill.total !== 'number') {
      return res.status(400).json({
        error: 'Invalid request',
        message: 'Missing or invalid bill breakdown',
      })
    }

    // Generate unique order ID (6-digit number)
    const orderId = `ORD-${Date.now().toString().slice(-6)}`

    // Prepare order data for database
    const orderData = {
      order_id: orderId,
      customer_name: order.customer.name,
      customer_phone: order.customer.phone,
      items: order.cartItems, // Store as JSON
      subtotal: bill.subtotal,
      delivery_charge: bill.deliveryCharge,
      delivery_waived: bill.deliveryWaived || false,
      total: bill.total,
      delivery_type: order.delivery.type,
      delivery_address: order.delivery.type === 'home' ? order.delivery.address : null,
      train_no: order.delivery.type === 'train' ? order.delivery.trainNo : null,
      seat_no: order.delivery.type === 'train' ? order.delivery.seatNo : null,
      coach: order.delivery.type === 'train' ? order.delivery.coach : null,
      special_instructions: order.specialInstructions || null,
      business_name: businessName || 'Cloud Kitchen',
      status: 'pending',
    }

    // Insert into Supabase
    const { data, error } = await supabase
      .from('orders')
      .insert([orderData])
      .select()
      .single()

    if (error) {
      console.error('Supabase insert error:', error)
      return res.status(500).json({
        error: 'Database error',
        message: 'Failed to save order',
        details: error.message,
      })
    }

    // Return success with order ID
    return res.status(200).json({
      success: true,
      orderId: orderId,
      verificationUrl: `${req.headers.origin || 'https://yourdomain.com'}/orders/${orderId}`,
      message: 'Order saved successfully',
    })
  } catch (error) {
    console.error('Unexpected error in save-order:', error)
    return res.status(500).json({
      error: 'Internal server error',
      message: error.message || 'An unexpected error occurred',
    })
  }
}
