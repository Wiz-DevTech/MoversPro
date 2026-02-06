import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

const LABOR_RATE = 100
const MIN_LABOR = 200
const MILEAGE_RATE = 1.5
const STAIRS_FEE = 50
const ASSEMBLY_RATE = 25
const HEAVY_FEE = 200

const TRUCK_FEES = {
  small: 50,
  medium: 75,
  large: 100
}

function calculateEstimate(input: any): number {
  const laborCost = Math.max(input.laborHours * LABOR_RATE, MIN_LABOR)
  const mileageCost = input.mileage * MILEAGE_RATE
  const truckCost = input.ownTruck ? 50 : TRUCK_FEES[input.truckSize] || 75
  const stairsCost = input.hasStairs ? STAIRS_FEE : 0
  const assemblyCost = input.assemblyCount * ASSEMBLY_RATE
  const heavyCost = input.moveType === 'heavy' ? HEAVY_FEE : 0

  return laborCost + mileageCost + truckCost + stairsCost + assemblyCost + heavyCost
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Validate required fields
    const {
      name,
      email,
      phone,
      pickupAddress,
      dropoffAddress,
      moveDate,
      moveType,
      laborHours,
      hasStairs,
      assemblyCount,
      ownTruck,
      truckSize,
      mileage,
      paymentMethod
    } = body

    if (!name || !email || !phone || !pickupAddress || !dropoffAddress || !moveDate) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Calculate estimate
    const estimatedTotal = calculateEstimate(body)
    const depositAmount = Math.min(50, estimatedTotal)

    // Create or find customer
    let customer = await db.user.findUnique({
      where: { email }
    })

    if (!customer) {
      customer = await db.user.create({
        data: {
          email,
          name,
          phone,
          role: 'customer'
        }
      })
    }

    // Create job
    const job = await db.job.create({
      data: {
        customerId: customer.id,
        status: 'pending',
        pickupAddress,
        dropoffAddress,
        moveType: moveType || 'standard',
        scheduledDate: new Date(moveDate),
        estimatedTotal,
        actualTotal: 0,
        pricing: {
          create: {
            laborHoursEst: laborHours || 2,
            laborHoursActual: 0,
            mileageEst: mileage || 10,
            mileageActual: 0,
            truckFee: ownTruck ? 50 : TRUCK_FEES[truckSize] || 75,
            stairsFee: hasStairs ? STAIRS_FEE : 0,
            assemblyFee: (assemblyCount || 0) * ASSEMBLY_RATE,
            heavyFee: moveType === 'heavy' ? HEAVY_FEE : 0,
            laborRate: LABOR_RATE,
            minLabor: MIN_LABOR,
            mileageRate: MILEAGE_RATE,
            hasStairs: hasStairs || false,
            assemblyCount: assemblyCount || 0,
            ownTruck: ownTruck || false
          }
        },
        invoice: {
          create: {
            depositPaid: true,
            depositAmount,
            finalPaid: false,
            paymentMethod: paymentMethod || 'stripe'
          }
        }
      },
      include: {
        pricing: true,
        invoice: true,
        customer: true
      }
    })

    // Add system message to chat
    await db.chatMessage.create({
      data: {
        jobId: job.id,
        senderId: customer.id,
        senderRole: 'system',
        message: `New job created for ${name}. Estimated total: $${estimatedTotal.toFixed(2)}`
      }
    })

    return NextResponse.json({
      success: true,
      jobId: job.id,
      job: {
        id: job.id,
        estimatedTotal: job.estimatedTotal,
        depositAmount,
        status: job.status
      }
    })
  } catch (error) {
    console.error('Error creating job:', error)
    return NextResponse.json(
      { error: 'Failed to create job' },
      { status: 500 }
    )
  }
}
