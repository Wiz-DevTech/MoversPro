import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// Mock driver locations for demo - in production, these would come from real GPS updates
const MOCK_DRIVERS = [
  {
    id: 'driver-1',
    name: 'John Smith',
    phone: '(555) 111-2222',
    status: 'heading_to',
    currentJobId: 'job-1',
    currentJobAddress: '123 Main St, Orlando, FL',
    lat: 28.5383,
    lng: -81.3792,
    lastUpdate: new Date().toISOString(),
    jobStatus: 'heading_to'
  },
  {
    id: 'driver-2',
    name: 'Mike Johnson',
    phone: '(555) 222-3333',
    status: 'working',
    currentJobId: 'job-2',
    currentJobAddress: '456 Oak Ave, Winter Park, FL',
    lat: 28.5998,
    lng: -81.3506,
    lastUpdate: new Date(Date.now() - 30000).toISOString(),
    jobStatus: 'working'
  },
  {
    id: 'driver-3',
    name: 'Sarah Williams',
    phone: '(555) 333-4444',
    status: 'idle',
    lat: 28.6659,
    lng: -81.3581,
    lastUpdate: new Date(Date.now() - 120000).toISOString()
  },
  {
    id: 'driver-4',
    name: 'David Brown',
    phone: '(555) 444-5555',
    status: 'working',
    currentJobId: 'job-3',
    currentJobAddress: '789 Pine St, Lake Mary, FL',
    lat: 28.7584,
    lng: -81.3326,
    lastUpdate: new Date(Date.now() - 60000).toISOString(),
    jobStatus: 'working'
  },
  {
    id: 'driver-5',
    name: 'Emily Davis',
    phone: '(555) 555-6666',
    status: 'heading_to',
    currentJobId: 'job-4',
    currentJobAddress: '321 Elm Dr, Sanford, FL',
    lat: 28.8028,
    lng: -81.2712,
    lastUpdate: new Date(Date.now() - 90000).toISOString(),
    jobStatus: 'heading_to'
  }
]

export async function GET(request: NextRequest) {
  try {
    // In production, you would query DriverLocation table
    // For demo, return mock data
    return NextResponse.json(MOCK_DRIVERS)
  } catch (error) {
    console.error('Error fetching driver locations:', error)
    return NextResponse.json([], { status: 200 })
  }
}
