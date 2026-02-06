import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { jobId, driverId } = body

    if (!jobId) {
      return NextResponse.json(
        { error: 'Missing jobId' },
        { status: 400 }
      )
    }

    const updateData: any = {
      updatedAt: new Date()
    }

    if (driverId) {
      updateData.driverId = driverId
    } else {
      updateData.driverId = null
    }

    const job = await db.job.update({
      where: { id: jobId },
      data: updateData,
      include: {
        customer: true,
        driver: true
      }
    })

    // Add assignment message to chat
    if (driverId) {
      await db.chatMessage.create({
        data: {
          jobId: job.id,
          senderId: job.customerId,
          senderRole: 'system',
          message: `Driver assigned: ${job.driver?.name || 'Unknown'}`
        }
      })
    } else {
      await db.chatMessage.create({
        data: {
          jobId: job.id,
          senderId: job.customerId,
          senderRole: 'system',
          message: 'Driver unassigned'
        }
      })
    }

    return NextResponse.json({
      success: true,
      job
    })
  } catch (error) {
    console.error('Error assigning driver:', error)
    return NextResponse.json(
      { error: 'Failed to assign driver' },
      { status: 500 }
    )
  }
}
