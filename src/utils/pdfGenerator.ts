/**
 * PDF Generator for Order Invoices
 * Generates password-protected PDF documents for WhatsApp orders
 */

import PDFDocument from 'pdfkit'
import type { OrderDetails } from '../types/order'
import type { BillBreakdown } from './billCalculator'
import { formatCurrencyShort } from './billCalculator'
import type { AppConfig } from '../types/config'

export interface PDFGeneratorOptions {
  order: OrderDetails
  bill: BillBreakdown
  config: AppConfig
  password: string
}

/**
 * Generate a password-protected PDF for an order
 *
 * @param options - PDF generation options
 * @returns Promise<Buffer> - PDF document as buffer
 */
export async function generateOrderPDF(options: PDFGeneratorOptions): Promise<Buffer> {
  const { order, bill, config, password } = options

  return new Promise((resolve, reject) => {
    try {
      // Create PDF document
      const doc = new PDFDocument({
        size: 'A4',
        margin: 50,
        info: {
          Title: 'Order Invoice',
          Author: config.business.name,
          Subject: `Order for ${order.customer.name}`,
          CreationDate: new Date(order.createdAt),
        },
        // Password protection
        userPassword: password,
        ownerPassword: generateOwnerPassword(),
        permissions: {
          printing: 'highResolution',
          modifying: false,
          copying: false,
          annotating: false,
          fillingForms: false,
          contentAccessibility: true,
          documentAssembly: false,
        },
      })

      const chunks: Buffer[] = []

      // Collect PDF chunks
      doc.on('data', (chunk) => chunks.push(chunk))
      doc.on('end', () => resolve(Buffer.concat(chunks)))
      doc.on('error', reject)

      // Define colors
      const primaryColor = config.ui?.theme?.primaryColor || '#ef4444'
      const darkGray = '#374151'
      const lightGray = '#6b7280'
      const bgGray = '#f9fafb'

      // Header Section
      drawHeader(doc, config, primaryColor)

      // Order Information
      doc.moveDown(2)
      doc.fontSize(10).fillColor(lightGray).text(`Order Date: ${formatDate(order.createdAt)}`, { align: 'right' })
      doc.moveDown(0.5)

      // Customer Information
      drawSection(doc, 'Customer Information', primaryColor)
      doc.fontSize(11).fillColor(darkGray)
      doc.text(`Name: ${order.customer.name}`, { continued: false })
      doc.text(`Phone: ${order.customer.phone}`, { continued: false })
      doc.moveDown()

      // Delivery Information
      drawSection(doc, 'Delivery Details', primaryColor)
      doc.fontSize(11).fillColor(darkGray)

      if (order.delivery.type === 'home') {
        doc.text('Type: Home Delivery', { continued: false })
        doc.text(`Address: ${order.delivery.address}`, { continued: false })
      } else {
        doc.text('Type: Train Delivery', { continued: false })
        doc.text(`Train No: ${order.delivery.trainNo}`, { continued: false })
        doc.text(`Coach: ${order.delivery.coach} | Seat: ${order.delivery.seatNo}`, { continued: false })
      }
      doc.moveDown()

      // Order Items Table
      drawSection(doc, 'Order Items', primaryColor)
      drawOrderItemsTable(doc, order, darkGray, lightGray, bgGray)

      // Bill Breakdown
      doc.moveDown(1)
      drawBillBreakdown(doc, bill, config, primaryColor, darkGray, lightGray)

      // Special Instructions
      if (order.specialInstructions) {
        doc.moveDown(1)
        drawSection(doc, 'Special Instructions', primaryColor)
        doc.fontSize(10).fillColor(darkGray).text(order.specialInstructions, {
          align: 'left',
          width: 500,
        })
        doc.moveDown()
      }

      // Footer
      drawFooter(doc, config, lightGray)

      // Finalize PDF
      doc.end()
    } catch (error) {
      reject(error)
    }
  })
}

/**
 * Draw header section with business branding
 */
function drawHeader(doc: PDFKit.PDFDocument, config: AppConfig, primaryColor: string): void {
  // Business name
  doc.fontSize(24).fillColor(primaryColor).text(config.business.name.toUpperCase(), {
    align: 'center',
  })

  // Tagline
  if (config.business.tagline) {
    doc.fontSize(12).fillColor('#6b7280').text(config.business.tagline, {
      align: 'center',
    })
  }

  // Draw separator line
  doc.moveDown(0.5)
  doc.strokeColor(primaryColor).lineWidth(2).moveTo(50, doc.y).lineTo(545, doc.y).stroke()
}

/**
 * Draw section heading
 */
function drawSection(doc: PDFKit.PDFDocument, title: string, color: string): void {
  doc.fontSize(14).fillColor(color).text(title, {
    underline: true,
  })
  doc.moveDown(0.5)
}

/**
 * Draw order items table
 */
function drawOrderItemsTable(
  doc: PDFKit.PDFDocument,
  order: OrderDetails,
  darkGray: string,
  lightGray: string,
  bgGray: string
): void {
  const tableTop = doc.y
  const itemHeight = 25
  const columnWidths = {
    item: 250,
    qty: 60,
    price: 80,
    total: 80,
  }

  // Table headers
  doc.fontSize(10).fillColor(lightGray)
  doc.text('Item', 50, tableTop, { width: columnWidths.item, continued: false })
  doc.text('Qty', 310, tableTop, { width: columnWidths.qty, continued: false })
  doc.text('Price', 380, tableTop, { width: columnWidths.price, continued: false })
  doc.text('Total', 470, tableTop, { width: columnWidths.total, continued: false })

  // Draw header underline
  doc.strokeColor(lightGray).lineWidth(0.5).moveTo(50, doc.y + 2).lineTo(545, doc.y + 2).stroke()

  let yPosition = doc.y + 10

  // Table rows
  order.cartItems.forEach((item, index) => {
    const itemTotal = item.price * item.quantity
    const rowColor = index % 2 === 0 ? '#ffffff' : bgGray

    // Background for alternating rows
    if (index % 2 === 0) {
      doc.rect(50, yPosition - 5, 495, itemHeight).fill(rowColor)
    }

    // Item details
    doc.fontSize(10).fillColor(darkGray)
    doc.text(item.name, 50, yPosition, { width: columnWidths.item - 10 })

    // Special notes (if any)
    if (item.specialNotes) {
      doc.fontSize(8).fillColor(lightGray)
      doc.text(`  Note: ${item.specialNotes}`, 50, yPosition + 12, { width: columnWidths.item - 10 })
    }

    doc.fontSize(10).fillColor(darkGray)
    doc.text(item.quantity.toString(), 310, yPosition, { width: columnWidths.qty })
    doc.text(formatCurrencyShort(item.price), 380, yPosition, { width: columnWidths.price })
    doc.text(formatCurrencyShort(itemTotal), 470, yPosition, { width: columnWidths.total })

    yPosition += item.specialNotes ? itemHeight + 10 : itemHeight
  })

  doc.y = yPosition
}

/**
 * Draw bill breakdown section
 */
function drawBillBreakdown(
  doc: PDFKit.PDFDocument,
  bill: BillBreakdown,
  config: AppConfig,
  primaryColor: string,
  darkGray: string,
  lightGray: string
): void {
  const xPos = 380

  // Subtotal
  doc.fontSize(11).fillColor(darkGray)
  doc.text('Subtotal:', xPos, doc.y, { width: 80 })
  doc.text(formatCurrencyShort(bill.subtotal), xPos + 90, doc.y - 11, { width: 80, align: 'right' })

  doc.moveDown(0.5)

  // Delivery charge
  if (bill.deliveryWaived) {
    doc.fontSize(11).fillColor(lightGray)
    doc.text('Delivery:', xPos, doc.y, { width: 80 })
    doc.fontSize(11).fillColor(primaryColor).text('FREE!', xPos + 90, doc.y - 11, { width: 80, align: 'right' })

    // Show savings
    const deliveryConfig = bill.deliveryType === 'home'
      ? config.delivery.homeDelivery
      : config.delivery.trainDelivery
    doc.fontSize(9).fillColor(lightGray)
    doc.moveDown(0.3)
    doc.text(`(You saved ${formatCurrencyShort(deliveryConfig.charge)})`, xPos, doc.y, {
      width: 170,
      align: 'right'
    })
  } else {
    doc.fontSize(11).fillColor(darkGray)
    doc.text('Delivery:', xPos, doc.y, { width: 80 })
    doc.text(formatCurrencyShort(bill.deliveryCharge), xPos + 90, doc.y - 11, { width: 80, align: 'right' })
  }

  doc.moveDown(0.8)

  // Separator line
  doc.strokeColor(lightGray).lineWidth(1).moveTo(xPos, doc.y).lineTo(545, doc.y).stroke()

  doc.moveDown(0.5)

  // Total
  doc.fontSize(14).fillColor(primaryColor)
  doc.text('TOTAL:', xPos, doc.y, { width: 80 })
  doc.text(formatCurrencyShort(bill.total), xPos + 90, doc.y - 14, { width: 80, align: 'right' })

  // Tax included note
  doc.fontSize(8).fillColor(lightGray)
  doc.moveDown(0.5)
  doc.text('All prices include taxes', xPos, doc.y, { width: 170, align: 'right' })
}

/**
 * Draw footer section
 */
function drawFooter(doc: PDFKit.PDFDocument, config: AppConfig, lightGray: string): void {
  const bottomMargin = 50
  const footerY = doc.page.height - bottomMargin - 60

  doc.y = footerY

  // Separator line
  doc.strokeColor(lightGray).lineWidth(0.5).moveTo(50, doc.y).lineTo(545, doc.y).stroke()

  doc.moveDown(0.5)

  // Contact information
  doc.fontSize(9).fillColor(lightGray)

  if (config.business.address) {
    doc.text(config.business.address, { align: 'center' })
  }

  if (config.business.phone || config.business.whatsappNumber) {
    const phone = config.business.phone || config.business.whatsappNumber
    doc.text(`Phone: ${phone}`, { align: 'center' })
  }

  if (config.business.email) {
    doc.text(`Email: ${config.business.email}`, { align: 'center' })
  }

  // Thank you message
  doc.moveDown(0.5)
  doc.fontSize(10).fillColor('#000000').text('Thank you for your order!', { align: 'center' })
}

/**
 * Format date for display
 */
function formatDate(timestamp: number): string {
  const date = new Date(timestamp)
  return date.toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

/**
 * Generate a random owner password for PDF protection
 */
function generateOwnerPassword(): string {
  const charset = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*'
  let password = ''
  for (let i = 0; i < 32; i++) {
    password += charset.charAt(Math.floor(Math.random() * charset.length))
  }
  return password
}
