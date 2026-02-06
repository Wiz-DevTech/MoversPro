'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ArrowLeft, Truck, Navigation, MapPin, Clock, Users, Phone, RefreshCw, Maximize2 } from 'lucide-react'

interface Driver {
  id: string
  name: string
  phone: string
  status: 'idle' | 'heading_to' | 'working'
  currentJobId?: string
  currentJobAddress?: string
  lat: number
  lng: number
  lastUpdate: string
  jobStatus?: 'heading_to' | 'working'
}

// Simulated map data for Central Florida area
const MAP_BOUNDS = {
  minLat: 28.3,
  maxLat: 28.7,
  minLng: -81.5,
  maxLng: -81.2
}

export function FleetMap() {
  const [drivers, setDrivers] = useState<Driver[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedDriver, setSelectedDriver] = useState<Driver | null>(null)
  const [autoRefresh, setAutoRefresh] = useState(true)

  useEffect(() => {
    fetchDriverLocations()
    let interval: NodeJS.Timeout | null = null

    if (autoRefresh) {
      interval = setInterval(fetchDriverLocations, 5000)
    }

    return () => {
      if (interval) clearInterval(interval)
    }
  }, [autoRefresh])

  const fetchDriverLocations = async () => {
    try {
      const response = await fetch('/api/drivers/locations')
      if (response.ok) {
        const data = await response.json()
        setDrivers(data)
      } else {
        // Fallback to mock data if API not ready
        setDrivers(getMockDrivers())
      }
    } catch (error) {
      console.error('Failed to fetch driver locations:', error)
      setDrivers(getMockDrivers())
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'heading_to':
        return 'bg-yellow-500'
      case 'working':
        return 'bg-green-500'
      default:
        return 'bg-blue-500'
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'heading_to':
        return 'Heading To'
      case 'working':
        return 'Working'
      default:
        return 'Idle'
    }
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <Button variant="ghost" onClick={() => window.location.reload()} className="mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Home
        </Button>
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-3xl font-bold">Fleet GPS Tracking</h1>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setAutoRefresh(!autoRefresh)}
              className={autoRefresh ? 'bg-primary/10' : ''}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${autoRefresh ? 'animate-spin' : ''}`} />
              Auto-Refresh
            </Button>
            <Button variant="outline" size="sm" onClick={fetchDriverLocations}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>
        </div>
        <p className="text-muted-foreground">
          Real-time GPS tracking for all drivers. Drivers update location when status is "Heading To" or "Working".
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Map View */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Fleet Map</CardTitle>
                <Badge variant="outline">
                  <MapPin className="h-3 w-3 mr-1" />
                  Central Florida
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="relative h-[500px] bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 rounded-lg overflow-hidden">
                {/* Simulated Map Background */}
                <div className="absolute inset-0 opacity-30">
                  <svg width="100%" height="100%">
                    <defs>
                      <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                        <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="0.5"/>
                      </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill="url(#grid)" />
                  </svg>
                </div>

                {/* City Labels */}
                <div className="absolute top-[30%] left-[20%] text-xs font-semibold text-muted-foreground">Orlando</div>
                <div className="absolute top-[20%] left-[50%] text-xs font-semibold text-muted-foreground">Winter Park</div>
                <div className="absolute top-[60%] left-[70%] text-xs font-semibold text-muted-foreground">Lake Mary</div>
                <div className="absolute top-[70%] left-[30%] text-xs font-semibold text-muted-foreground">Sanford</div>

                {/* Driver Markers */}
                {drivers.map(driver => {
                  const x = ((driver.lng - MAP_BOUNDS.minLng) / (MAP_BOUNDS.maxLng - MAP_BOUNDS.minLng)) * 100
                  const y = ((MAP_BOUNDS.maxLat - driver.lat) / (MAP_BOUNDS.maxLat - MAP_BOUNDS.minLat)) * 100
                  const statusColor = getStatusColor(driver.status)
                  const isSelected = selectedDriver?.id === driver.id

                  return (
                    <div
                      key={driver.id}
                      onClick={() => setSelectedDriver(driver)}
                      className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer"
                      style={{ left: `${x}%`, top: `${y}%` }}
                    >
                      {/* Pulse Animation */}
                      {(driver.status === 'heading_to' || driver.status === 'working') && (
                        <div className={`absolute inset-0 rounded-full ${statusColor} animate-ping opacity-30`} />
                      )}

                      {/* Marker */}
                      <div className={`relative flex items-center justify-center w-10 h-10 rounded-full ${statusColor} ${isSelected ? 'ring-4 ring-primary ring-offset-2' : ''} shadow-lg`}>
                        <Truck className="h-5 w-5 text-white" />
                      </div>

                      {/* Label */}
                      <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-white dark:bg-slate-800 px-2 py-1 rounded shadow-md whitespace-nowrap">
                        <span className="text-xs font-medium">{driver.name.split(' ')[0]}</span>
                      </div>
                    </div>
                  )
                })}

                {/* Legend */}
                <div className="absolute bottom-4 left-4 bg-white/90 dark:bg-slate-800/90 p-4 rounded-lg shadow-lg">
                  <h4 className="font-semibold mb-2 text-sm">Driver Status</h4>
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-blue-500" />
                      <span>Idle</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-yellow-500" />
                      <span>Heading To</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-green-500" />
                      <span>Working</span>
                    </div>
                  </div>
                </div>

                {/* Map Controls */}
                <div className="absolute top-4 right-4 flex flex-col gap-2">
                  <Button size="icon" variant="secondary" className="h-8 w-8">
                    <Maximize2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Driver List */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Active Drivers</CardTitle>
              <CardDescription>{drivers.filter(d => d.status !== 'idle').length} active</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 max-h-[500px] overflow-y-auto">
              {loading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                </div>
              ) : drivers.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No drivers online</p>
              ) : (
                drivers.map(driver => (
                  <DriverCard
                    key={driver.id}
                    driver={driver}
                    isSelected={selectedDriver?.id === driver.id}
                    onClick={() => setSelectedDriver(driver)}
                  />
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Selected Driver Details */}
      {selectedDriver && (
        <Card className="mt-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Driver Details</CardTitle>
                <CardDescription>{selectedDriver.name}</CardDescription>
              </div>
              <Badge className={`${getStatusColor(selectedDriver.status)} text-white`}>
                {getStatusLabel(selectedDriver.status)}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">{selectedDriver.phone}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">
                  {selectedDriver.lat.toFixed(4)}, {selectedDriver.lng.toFixed(4)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">
                  Last update: {new Date(selectedDriver.lastUpdate).toLocaleTimeString()}
                </span>
              </div>
            </div>
            {selectedDriver.currentJobAddress && (
              <div className="mt-4 p-4 bg-muted rounded-lg">
                <div className="flex items-start gap-2">
                  <Navigation className="h-4 w-4 text-muted-foreground mt-1" />
                  <div>
                    <p className="text-sm text-muted-foreground">Current Job Location</p>
                    <p className="font-medium">{selectedDriver.currentJobAddress}</p>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function DriverCard({ driver, isSelected, onClick }: { driver: Driver, isSelected: boolean, onClick: () => void }) {
  const statusColor = driver.status === 'heading_to' ? 'bg-yellow-500' : driver.status === 'working' ? 'bg-green-500' : 'bg-blue-500'

  return (
    <div
      onClick={onClick}
      className={`p-4 border rounded-lg cursor-pointer transition-all ${isSelected ? 'border-primary bg-primary/5' : 'hover:border-primary/50'}`}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-muted-foreground" />
          <span className="font-medium">{driver.name}</span>
        </div>
        <div className={`w-2 h-2 rounded-full ${statusColor} ${driver.status !== 'idle' ? 'animate-pulse' : ''}`} />
      </div>
      {driver.currentJobAddress && (
        <div className="text-sm text-muted-foreground">
          <MapPin className="h-3 w-3 inline mr-1" />
          {driver.currentJobAddress.slice(0, 30)}...
        </div>
      )}
      <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
        <Clock className="h-3 w-3" />
        {new Date(driver.lastUpdate).toLocaleTimeString()}
      </div>
    </div>
  )
}

// Mock data for demonstration
function getMockDrivers(): Driver[] {
  return [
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
}
