import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const jobs = await db.job.findMany({
      include: {
        customer: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true
          }
        },
        driver: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true
          }
        },
        pricing: true,
        invoice: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    const formattedJobs = jobs.map(job => ({
      id: job.id,
      customerId: job.customerId,
      customerName: job.customer.name,
      customerEmail: job.customer.email,
      customerPhone: job.customer.phone,
      driverId: job.driverId,
      driverName: job.driver?.name,
      status: job.status,
      pickupAddress: job.pickupAddress,
      dropoffAddress: job.dropoffAddress,
      moveType: job.moveType,
      scheduledDate: job.scheduledDate?.toISOString(),
      estimatedTotal: job.estimatedTotal,
      actualTotal: job.actualTotal,
      createdAt: job.createdAt.toISOString(),
      pricing: job.pricing ? {
        laborHoursEst: job.pricing.laborHoursEst,
        mileageEst: job.pricing.mileageEst,
        hasStairs: job.pricing.hasStairs,
        assemblyCount: job.pricing.assemblyCount
      } : undefined
    }))

    return NextResponse.json(formattedJobs)
  } catch (error) {
    console.error('Error fetching jobs:', error)
    return NextResponse.json(
      { error: 'Failed to fetch jobs' },
      { status: 500 }
    )
  }
}
