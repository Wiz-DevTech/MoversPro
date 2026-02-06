import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { jobId } = body

    if (!jobId) {
      return NextResponse.json(
        { error: 'Missing jobId' },
        { status: 400 }
      )
    }

    // Update invoice as finalized
    const invoice = await db.invoice.update({
      where: { jobId },
      data: {
        finalizedAt: new Date()
      },
      include: {
        job: {
          include: {
            customer: true
          }
        }
      }
    })

    // Add notification message to chat
    await db.chatMessage.create({
      data: {
        jobId,
        senderId: invoice.job.customerId,
        senderRole: 'system',
        message: `Invoice finalized. Total: $${invoice.job.actualTotal.toFixed(2)}. Remaining balance: $${(invoice.job.actualTotal - invoice.depositAmount).toFixed(2)}`
      }
    })

    return NextResponse.json({
      success: true,
      invoice
    })
  } catch (error) {
    console.error('Error finalizing invoice:', error)
    return NextResponse.json(
      { error: 'Failed to finalize invoice' },
      { status: 500 }
    )
  }
}
