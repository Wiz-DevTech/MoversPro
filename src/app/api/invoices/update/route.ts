import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

const LABOR_RATE = 100
const MIN_LABOR = 200
const MILEAGE_RATE = 1.5

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const {
      jobId,
      actualLaborHours,
      actualMileage,
      actualTruckFee,
      actualStairsFee,
      actualAssemblyFee,
      actualHeavyFee
    } = body

    if (!jobId) {
      return NextResponse.json(
        { error: 'Missing jobId' },
        { status: 400 }
      )
    }

    // Calculate final total
    const laborCost = Math.max((actualLaborHours || 0) * LABOR_RATE, MIN_LABOR)
    const mileageCost = (actualMileage || 0) * MILEAGE_RATE
    const truckCost = actualTruckFee || 0
    const stairsCost = actualStairsFee || 0
    const assemblyCost = actualAssemblyFee || 0
    const heavyCost = actualHeavyFee || 0

    const finalTotal = laborCost + mileageCost + truckCost + stairsCost + assemblyCost + heavyCost

    // Update job pricing and total
    const job = await db.job.update({
      where: { id: jobId },
      data: {
        actualTotal: finalTotal,
        pricing: {
          update: {
            laborHoursActual: actualLaborHours || 0,
            mileageActual: actualMileage || 0
          }
        }
      },
      include: {
        pricing: true,
        invoice: true,
        customer: true
      }
    })

    return NextResponse.json({
      success: true,
      job
    })
  } catch (error) {
    console.error('Error updating invoice:', error)
    return NextResponse.json(
      { error: 'Failed to update invoice' },
      { status: 500 }
    )
  }
}
