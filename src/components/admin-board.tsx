'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { ArrowLeft, Clock, MapPin, Phone, Mail, Calendar, DollarSign, Users, Filter, MoreHorizontal, CheckCircle, XCircle, Truck, Navigation, FileText } from 'lucide-react'

interface Job {
  id: string
  customerId: string
  customerName: string
  customerEmail: string
  customerPhone: string
  driverId?: string
  driverName?: string
  status: 'pending' | 'scheduled' | 'heading_to' | 'working' | 'completed' | 'invoiced'
  pickupAddress: string
  dropoffAddress: string
  moveType: 'standard' | 'heavy'
  scheduledDate?: string
  estimatedTotal: number
  actualTotal: number
  createdAt: string
  pricing?: {
    laborHoursEst: number
    mileageEst: number
    hasStairs: boolean
    assemblyCount: number
  }
}

const STATUS_COLORS = {
  pending: 'bg-yellow-500',
  scheduled: 'bg-blue-500',
  heading_to: 'bg-orange-500',
  working: 'bg-green-500',
  completed: 'bg-purple-500',
  invoiced: 'bg-gray-500'
}

const STATUS_LABELS = {
  pending: 'Pending',
  scheduled: 'Scheduled',
  heading_to: 'Heading To',
  working: 'In Progress',
  completed: 'Completed',
  invoiced: 'Invoiced'
}

export function AdminBoard() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedJob, setSelectedJob] = useState<Job | null>(null)
  const [newStatus, setNewStatus] = useState<string>('')
  const [drivers, setDrivers] = useState<Array<{ id: string, name: string }>>([])

  useEffect(() => {
    fetchJobs()
    fetchDrivers()
    // Simulate real-time updates
    const interval = setInterval(fetchJobs, 30000)
    return () => clearInterval(interval)
  }, [])

  const fetchJobs = async () => {
    try {
      const response = await fetch('/api/jobs/list')
      if (response.ok) {
        const data = await response.json()
        setJobs(data)
      }
    } catch (error) {
      console.error('Failed to fetch jobs:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchDrivers = async () => {
    try {
      const response = await fetch('/api/users/drivers')
      if (response.ok) {
        const data = await response.json()
        setDrivers(data)
      }
    } catch (error) {
      console.error('Failed to fetch drivers:', error)
    }
  }

  const updateJobStatus = async (jobId: string, status: string) => {
    try {
      const response = await fetch('/api/jobs/update-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId, status })
      })

      if (response.ok) {
        await fetchJobs()
        setSelectedJob(null)
      } else {
        throw new Error('Failed to update status')
      }
    } catch (error) {
      console.error('Failed to update job status:', error)
      alert('Failed to update status. Please try again.')
    }
  }

  const assignDriver = async (jobId: string, driverId: string) => {
    try {
      const response = await fetch('/api/jobs/assign-driver', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId, driverId })
      })

      if (response.ok) {
        await fetchJobs()
      } else {
        throw new Error('Failed to assign driver')
      }
    } catch (error) {
      console.error('Failed to assign driver:', error)
      alert('Failed to assign driver. Please try again.')
    }
  }

  const filteredJobs = jobs.filter(job => {
    const matchesStatus = filterStatus === 'all' || job.status === filterStatus
    const matchesSearch = !searchQuery ||
      job.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.pickupAddress.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.dropoffAddress.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.id.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesStatus && matchesSearch
  })

  const getStatusCount = (status: string) => {
    return jobs.filter(job => job.status === status).length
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
          <h1 className="text-3xl font-bold">Admin Operations Board</h1>
          <Button onClick={fetchJobs} variant="outline" size="sm">
            <Users className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        <StatCard label="Pending" count={getStatusCount('pending')} color="yellow" />
        <StatCard label="Scheduled" count={getStatusCount('scheduled')} color="blue" />
        <StatCard label="Heading To" count={getStatusCount('heading_to')} color="orange" />
        <StatCard label="Working" count={getStatusCount('working')} color="green" />
        <StatCard label="Completed" count={getStatusCount('completed')} color="purple" />
        <StatCard label="Invoiced" count={getStatusCount('invoiced')} color="gray" />
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name, address, or job ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-full md:w-[200px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="scheduled">Scheduled</SelectItem>
                <SelectItem value="heading_to">Heading To</SelectItem>
                <SelectItem value="working">Working</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="invoiced">Invoiced</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Job Board */}
      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading jobs...</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredJobs.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No jobs found</p>
              </CardContent>
            </Card>
          ) : (
            filteredJobs.map(job => (
              <JobCard
                key={job.id}
                job={job}
                onView={() => setSelectedJob(job)}
              />
            ))
          )}
        </div>
      )}

      {/* Job Details Dialog */}
      {selectedJob && (
        <JobDetailsDialog
          job={selectedJob}
          drivers={drivers}
          onClose={() => setSelectedJob(null)}
          onUpdateStatus={(status) => updateJobStatus(selectedJob.id, status)}
          onAssignDriver={(driverId) => assignDriver(selectedJob.id, driverId)}
        />
      )}
    </div>
  )
}

function StatCard({ label, count, color }: { label: string, count: number, color: string }) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="text-2xl font-bold">{count}</p>
          </div>
          <div className={`w-3 h-3 rounded-full bg-${color}-500`} />
        </div>
      </CardContent>
    </Card>
  )
}

function JobCard({ job, onView }: { job: Job, onView: () => void }) {
  const statusColor = STATUS_COLORS[job.status] || 'bg-gray-500'
  const statusLabel = STATUS_LABELS[job.status] || job.status

  return (
    <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={onView}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <Badge variant="secondary">{job.id.slice(0, 8)}</Badge>
              <Badge className={`${statusColor} text-white`}>{statusLabel}</Badge>
              {job.moveType === 'heavy' && <Badge variant="outline">Heavy Move</Badge>}
            </div>
            <h3 className="text-xl font-semibold">{job.customerName}</h3>
          </div>
          <Button variant="ghost" size="sm">
            <MoreHorizontal className="h-5 w-5" />
          </Button>
        </div>

        <div className="grid md:grid-cols-2 gap-4 text-sm">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-muted-foreground">
              <MapPin className="h-4 w-4" />
              <span className="truncate">{job.pickupAddress}</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Navigation className="h-4 w-4" />
              <span className="truncate">{job.dropoffAddress}</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Phone className="h-4 w-4" />
              <span>{job.customerPhone}</span>
            </div>
          </div>
          <div className="space-y-2">
            {job.scheduledDate && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="h-4 w-4" />
                <span>{new Date(job.scheduledDate).toLocaleDateString()}</span>
              </div>
            )}
            <div className="flex items-center gap-2 text-muted-foreground">
              <Users className="h-4 w-4" />
              <span>{job.driverName || 'Unassigned'}</span>
            </div>
            <div className="flex items-center gap-2 font-semibold text-primary">
              <DollarSign className="h-4 w-4" />
              <span>${job.estimatedTotal.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function JobDetailsDialog({
  job,
  drivers,
  onClose,
  onUpdateStatus,
  onAssignDriver
}: {
  job: Job
  drivers: Array<{ id: string, name: string }>
  onClose: () => void
  onUpdateStatus: (status: string) => void
  onAssignDriver: (driverId: string) => void
}) {
  const [selectedDriver, setSelectedDriver] = useState(job.driverId || '')
  const [notes, setNotes] = useState('')

  const handleStatusUpdate = () => {
    onUpdateStatus(newStatus)
  }

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle>Job Details</DialogTitle>
              <DialogDescription>
                {job.id.slice(0, 8)} - {STATUS_LABELS[job.status]}
              </DialogDescription>
            </div>
            <Badge className={`${STATUS_COLORS[job.status]} text-white`}>
              {STATUS_LABELS[job.status]}
            </Badge>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* Customer Info */}
          <div>
            <h3 className="font-semibold mb-3">Customer Information</h3>
            <Card>
              <CardContent className="p-4 space-y-2">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">{job.customerName}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{job.customerEmail}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{job.customerPhone}</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Move Details */}
          <div>
            <h3 className="font-semibold mb-3">Move Details</h3>
            <Card>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground mt-1" />
                  <div>
                    <p className="text-sm text-muted-foreground">Pickup</p>
                    <p className="font-medium">{job.pickupAddress}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Navigation className="h-4 w-4 text-muted-foreground mt-1" />
                  <div>
                    <p className="text-sm text-muted-foreground">Dropoff</p>
                    <p className="font-medium">{job.dropoffAddress}</p>
                  </div>
                </div>
                {job.scheduledDate && (
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Scheduled Date</p>
                      <p className="font-medium">{new Date(job.scheduledDate).toLocaleString()}</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Pricing Details */}
          {job.pricing && (
            <div>
              <h3 className="font-semibold mb-3">Pricing Details</h3>
              <Card>
                <CardContent className="p-4 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Labor (Est)</span>
                    <span>{job.pricing.laborHoursEst} hrs</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Mileage (Est)</span>
                    <span>{job.pricing.mileageEst} mi</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Stairs</span>
                    <span>{job.pricing.hasStairs ? 'Yes' : 'No'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Assembly</span>
                    <span>{job.pricing.assemblyCount} items</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between text-lg font-bold">
                    <span>Estimated Total</span>
                    <span className="text-primary">${job.estimatedTotal.toFixed(2)}</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Driver Assignment */}
          <div>
            <h3 className="font-semibold mb-3">Driver Assignment</h3>
            <div className="space-y-2">
              <Label>Assign Driver</Label>
              <Select value={selectedDriver} onValueChange={setSelectedDriver}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a driver" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Unassigned</SelectItem>
                  {drivers.map(driver => (
                    <SelectItem key={driver.id} value={driver.id}>
                      {driver.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                onClick={() => onAssignDriver(selectedDriver)}
                disabled={!selectedDriver || selectedDriver === job.driverId}
                className="w-full"
              >
                <Truck className="h-4 w-4 mr-2" />
                {job.driverId ? 'Reassign Driver' : 'Assign Driver'}
              </Button>
            </div>
          </div>

          {/* Status Update */}
          <div>
            <h3 className="font-semibold mb-3">Update Status</h3>
            <div className="space-y-2">
              <Label>New Status</Label>
              <Select value={newStatus} onValueChange={setNewStatus}>
                <SelectTrigger>
                  <SelectValue placeholder="Select new status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="scheduled">Scheduled</SelectItem>
                  <SelectItem value="heading_to">Heading To</SelectItem>
                  <SelectItem value="working">Working</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="invoiced">Invoiced</SelectItem>
                </SelectContent>
              </Select>
              <Button
                onClick={handleStatusUpdate}
                disabled={!newStatus || newStatus === job.status}
                className="w-full"
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                Update Status
              </Button>
            </div>
          </div>

          {/* Notes */}
          <div>
            <h3 className="font-semibold mb-3">Notes</h3>
            <Textarea
              placeholder="Add internal notes about this job..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 mt-6">
          <Button variant="outline" onClick={onClose}>Close</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
