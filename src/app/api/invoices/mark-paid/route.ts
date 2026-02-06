import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { jobId, paymentMethod } = body

    if (!jobId || !paymentMethod) {
      return NextResponse.json(
        { error: 'Missing jobId or paymentMethod' },
        { status: 400 }
      )
    }

    const validMethods = ['stripe', 'paypal', 'cashapp', 'cash']
    if (!validMethods.includes(paymentMethod)) {
      return NextResponse.json(
        { error: 'Invalid payment method' },
        { status: 400 }
      )
    }

    // Update invoice as paid
    const invoice = await db.invoice.update({
      where: { jobId },
      data: {
        finalPaid: true,
        paymentMethod
      },
      include: {
        job: {
          include: {
            customer: true
          }
        }
      }
    })

    // Add payment confirmation message to chat
    await db.chatMessage.create({
      data: {
        jobId,
        senderId: invoice.job.customerId,
        senderRole: 'system',
        message: `Payment received via ${paymentMethod.toUpperCase()}. Invoice fully paid! ✓`
      }
    })

    return NextResponse.json({
      success: true,
      invoice
    })
  } catch (error) {
    console.error('Error marking invoice as paid:', error)
    return NextResponse.json(
      { error: 'Failed to mark invoice as paid' },
      { status: 500 }
    )
  }
}
