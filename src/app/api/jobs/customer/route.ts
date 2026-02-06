import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    // For demo, return all jobs. In production, you'd authenticate and get user's jobs
    const jobs = await db.job.findMany({
      where: {
        status: {
          in: ['pending', 'scheduled', 'heading_to', 'working', 'completed']
        }
      },
      select: {
        id: true,
        status: true,
        pickupAddress: true,
        dropoffAddress: true,
        scheduledDate: true,
        estimatedTotal: true,
        createdAt: true
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 10
    })

    return NextResponse.json(jobs)
  } catch (error) {
    console.error('Error fetching customer jobs:', error)
    return NextResponse.json([], { status: 200 })
  }
}
