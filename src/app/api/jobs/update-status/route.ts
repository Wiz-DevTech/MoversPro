import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { jobId, status } = body

    if (!jobId || !status) {
      return NextResponse.json(
        { error: 'Missing jobId or status' },
        { status: 400 }
      )
    }

    const validStatuses = ['pending', 'scheduled', 'heading_to', 'working', 'completed', 'invoiced']
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { error: 'Invalid status' },
        { status: 400 }
      )
    }

    const job = await db.job.update({
      where: { id: jobId },
      data: {
        status,
        updatedAt: new Date()
      },
      include: {
        customer: true,
        driver: true
      }
    })

    // Add status update message to chat
    await db.chatMessage.create({
      data: {
        jobId: job.id,
        senderId: job.customerId,
        senderRole: 'system',
        message: `Job status updated to: ${status.replace(/_/g, ' ').toUpperCase()}`
      }
    })

    return NextResponse.json({
      success: true,
      job
    })
  } catch (error) {
    console.error('Error updating job status:', error)
    return NextResponse.json(
      { error: 'Failed to update job status' },
      { status: 500 }
    )
  }
}
