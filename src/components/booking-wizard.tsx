'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Slider } from '@/components/ui/slider'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { ArrowLeft, ArrowRight, Truck, MapPin, Clock, Calculator, CheckCircle, CreditCard, Wallet } from 'lucide-react'

type Step = 'details' | 'services' | 'review' | 'payment'

interface BookingData {
  // Contact Info
  name: string
  email: string
  phone: string
  // Move Details
  pickupAddress: string
  dropoffAddress: string
  moveDate: string
  moveType: 'standard' | 'heavy'
  // Services
  laborHours: number
  hasStairs: boolean
  assemblyCount: number
  ownTruck: boolean
  truckSize: 'small' | 'medium' | 'large'
  mileage: number
  // Pricing
  estimatedTotal: number
  depositAmount: number
  // Payment
  paymentMethod: 'stripe' | 'paypal' | 'cashapp'
}

const TRUCK_FEES = {
  small: 50,
  medium: 75,
  large: 100
}

const LABOR_RATE = 100
const MIN_LABOR = 200
const MILEAGE_RATE = 1.5
const STAIRS_FEE = 50
const ASSEMBLY_RATE = 25
const HEAVY_FEE = 200

export function BookingWizard({ onComplete }: { onComplete: (jobId: string) => void }) {
  const [currentStep, setCurrentStep] = useState<Step>('details')
  const [loading, setLoading] = useState(false)
  const [bookingData, setBookingData] = useState<BookingData>({
    name: '',
    email: '',
    phone: '',
    pickupAddress: '',
    dropoffAddress: '',
    moveDate: '',
    moveType: 'standard',
    laborHours: 2,
    hasStairs: false,
    assemblyCount: 0,
    ownTruck: false,
    truckSize: 'medium',
    mileage: 10,
    estimatedTotal: 0,
    depositAmount: 50,
    paymentMethod: 'stripe'
  })

  const calculateEstimate = (data: BookingData): number => {
    const laborCost = Math.max(data.laborHours * LABOR_RATE, MIN_LABOR)
    const mileageCost = data.mileage * MILEAGE_RATE
    const truckCost = data.ownTruck ? 50 : TRUCK_FEES[data.truckSize]
    const stairsCost = data.hasStairs ? STAIRS_FEE : 0
    const assemblyCost = data.assemblyCount * ASSEMBLY_RATE
    const heavyCost = data.moveType === 'heavy' ? HEAVY_FEE : 0

    return laborCost + mileageCost + truckCost + stairsCost + assemblyCost + heavyCost
  }

  const updateEstimate = () => {
    const total = calculateEstimate(bookingData)
    setBookingData(prev => ({ ...prev, estimatedTotal: total, depositAmount: Math.min(50, total) }))
  }

  const updateBookingData = (updates: Partial<BookingData>) => {
    const newData = { ...bookingData, ...updates }
    setBookingData(newData)
  }

  const canProceed = () => {
    switch (currentStep) {
      case 'details':
        return bookingData.name && bookingData.email && bookingData.phone &&
               bookingData.pickupAddress && bookingData.dropoffAddress && bookingData.moveDate
      case 'services':
        return true
      case 'review':
        return true
      case 'payment':
        return true
      default:
        return false
    }
  }

  const handleNext = () => {
    if (canProceed()) {
      if (currentStep === 'services') {
        updateEstimate()
      }
      const steps: Step[] = ['details', 'services', 'review', 'payment']
      const currentIndex = steps.indexOf(currentStep)
      if (currentIndex < steps.length - 1) {
        setCurrentStep(steps[currentIndex + 1])
      }
    }
  }

  const handleBack = () => {
    const steps: Step[] = ['details', 'services', 'review', 'payment']
    const currentIndex = steps.indexOf(currentStep)
    if (currentIndex > 0) {
      setCurrentStep(steps[currentIndex - 1])
    }
  }

  const handleSubmit = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/jobs/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookingData)
      })

      if (response.ok) {
        const { jobId } = await response.json()
        onComplete(jobId)
      } else {
        throw new Error('Failed to create booking')
      }
    } catch (error) {
      console.error('Booking error:', error)
      alert('Failed to create booking. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const getStepNumber = () => {
    const steps: Step[] = ['details', 'services', 'review', 'payment']
    return steps.indexOf(currentStep) + 1
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Button variant="ghost" onClick={() => window.location.reload()} className="mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Home
          </Button>
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-3xl font-bold">Book Your Move</h1>
            <Badge variant="outline">Step {getStepNumber()} of 4</Badge>
          </div>
          {/* Progress Bar */}
          <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-300"
              style={{ width: `${(getStepNumber() / 4) * 100}%` }}
            />
          </div>
        </div>

        {/* Step Content */}
        <Card>
          <CardContent className="p-6">
            {currentStep === 'details' && (
              <DetailsStep
                data={bookingData}
                onChange={updateBookingData}
              />
            )}
            {currentStep === 'services' && (
              <ServicesStep
                data={bookingData}
                onChange={updateBookingData}
                onEstimateChange={updateEstimate}
              />
            )}
            {currentStep === 'review' && (
              <ReviewStep
                data={bookingData}
                onEdit={() => setCurrentStep('details')}
              />
            )}
            {currentStep === 'payment' && (
              <PaymentStep
                data={bookingData}
                onChange={updateBookingData}
                onSubmit={handleSubmit}
                loading={loading}
              />
            )}
          </CardContent>
        </Card>

        {/* Navigation Buttons */}
        {currentStep !== 'payment' && (
          <div className="flex justify-between mt-6">
            <Button
              variant="outline"
              onClick={handleBack}
              disabled={currentStep === 'details'}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <Button
              onClick={handleNext}
              disabled={!canProceed()}
            >
              Next
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}

function DetailsStep({ data, onChange }: { data: BookingData, onChange: (updates: Partial<BookingData>) => void }) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold mb-2">Contact Information</h2>
        <p className="text-muted-foreground">We'll use this to send you updates and your quote.</p>
      </div>

      <div className="grid gap-4">
        <div>
          <Label htmlFor="name">Full Name *</Label>
          <Input
            id="name"
            value={data.name}
            onChange={(e) => onChange({ name: e.target.value })}
            placeholder="John Doe"
          />
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="email">Email *</Label>
            <Input
              id="email"
              type="email"
              value={data.email}
              onChange={(e) => onChange({ email: e.target.value })}
              placeholder="john@example.com"
            />
          </div>
          <div>
            <Label htmlFor="phone">Phone Number *</Label>
            <Input
              id="phone"
              type="tel"
              value={data.phone}
              onChange={(e) => onChange({ phone: e.target.value })}
              placeholder="(555) 123-4567"
            />
          </div>
        </div>
      </div>

      <Separator />

      <div>
        <h2 className="text-2xl font-semibold mb-2">Move Details</h2>
        <p className="text-muted-foreground">Tell us about your move locations.</p>
      </div>

      <div className="grid gap-4">
        <div>
          <Label htmlFor="pickup">Pickup Address *</Label>
          <div className="relative">
            <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              id="pickup"
              value={data.pickupAddress}
              onChange={(e) => onChange({ pickupAddress: e.target.value })}
              placeholder="123 Main St, Orlando, FL"
              className="pl-10"
            />
          </div>
        </div>
        <div>
          <Label htmlFor="dropoff">Dropoff Address *</Label>
          <div className="relative">
            <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              id="dropoff"
              value={data.dropoffAddress}
              onChange={(e) => onChange({ dropoffAddress: e.target.value })}
              placeholder="456 Oak Ave, Winter Park, FL"
              className="pl-10"
            />
          </div>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="date">Move Date *</Label>
            <Input
              id="date"
              type="date"
              value={data.moveDate}
              onChange={(e) => onChange({ moveDate: e.target.value })}
              min={new Date().toISOString().split('T')[0]}
            />
          </div>
          <div>
            <Label htmlFor="moveType">Move Type</Label>
            <Select
              value={data.moveType}
              onValueChange={(value: 'standard' | 'heavy') => onChange({ moveType: value })}
            >
              <SelectTrigger id="moveType">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="standard">Standard Move</SelectItem>
                <SelectItem value="heavy">Heavy/Bulky Items (+$200)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
    </div>
  )
}

function ServicesStep({
  data,
  onChange,
  onEstimateChange
}: {
  data: BookingData
  onChange: (updates: Partial<BookingData>) => void
  onEstimateChange: () => void
}) {
  const calculateEstimate = () => {
    const laborCost = Math.max(data.laborHours * LABOR_RATE, MIN_LABOR)
    const mileageCost = data.mileage * MILEAGE_RATE
    const truckCost = data.ownTruck ? 50 : TRUCK_FEES[data.truckSize]
    const stairsCost = data.hasStairs ? STAIRS_FEE : 0
    const assemblyCost = data.assemblyCount * ASSEMBLY_RATE
    const heavyCost = data.moveType === 'heavy' ? HEAVY_FEE : 0
    return laborCost + mileageCost + truckCost + stairsCost + assemblyCost + heavyCost
  }

  const estimate = calculateEstimate()

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold mb-2">Select Services</h2>
        <p className="text-muted-foreground">Customize your move with the services you need.</p>
      </div>

      {/* Labor Hours */}
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <Label htmlFor="laborHours">Labor Hours (Minimum 2 hours)</Label>
          <Badge variant="secondary">${data.laborHours} × ${LABOR_RATE}/hr</Badge>
        </div>
        <Slider
          id="laborHours"
          min={2}
          max={12}
          step={1}
          value={[data.laborHours]}
          onValueChange={([value]) => {
            onChange({ laborHours: value })
            onEstimateChange()
          }}
          className="cursor-pointer"
        />
        <div className="text-center font-semibold text-lg">{data.laborHours} hours</div>
        <Alert>
          <Clock className="h-4 w-4" />
          <AlertDescription>
            Minimum charge: ${MIN_LABOR} ({MIN_LABOR / LABOR_RATE} hours minimum)
          </AlertDescription>
        </Alert>
      </div>

      <Separator />

      {/* Truck Selection */}
      <div className="space-y-3">
        <Label>Truck Option</Label>
        <div className="flex items-center justify-between p-4 border rounded-lg">
          <div className="space-y-1">
            <div className="font-semibold">Use Our Truck</div>
            <div className="text-sm text-muted-foreground">We provide the truck and driver</div>
          </div>
          <Switch
            checked={!data.ownTruck}
            onCheckedChange={(checked) => {
              onChange({ ownTruck: !checked })
              onEstimateChange()
            }}
          />
        </div>

        {!data.ownTruck && (
          <div className="space-y-2 pl-4">
            <Label>Truck Size</Label>
            <Select
              value={data.truckSize}
              onValueChange={(value: 'small' | 'medium' | 'large') => {
                onChange({ truckSize: value })
                onEstimateChange()
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="small">Small Truck (Studio/1BR) - ${TRUCK_FEES.small}</SelectItem>
                <SelectItem value="medium">Medium Truck (2-3BR) - ${TRUCK_FEES.medium}</SelectItem>
                <SelectItem value="large">Large Truck (4+BR) - ${TRUCK_FEES.large}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}

        {data.ownTruck && (
          <Alert>
            <Truck className="h-4 w-4" />
            <AlertDescription>
              Using your own truck? We'll send a team of movers. Flat fee of $50 applies.
            </AlertDescription>
          </Alert>
        )}
      </div>

      <Separator />

      {/* Mileage */}
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <Label htmlFor="mileage">Estimated Mileage</Label>
          <Badge variant="secondary">${data.mileage} × ${MILEAGE_RATE}/mi</Badge>
        </div>
        <Slider
          id="mileage"
          min={1}
          max={100}
          step={1}
          value={[data.mileage]}
          onValueChange={([value]) => {
            onChange({ mileage: value })
            onEstimateChange()
          }}
          className="cursor-pointer"
        />
        <div className="text-center font-semibold text-lg">{data.mileage} miles</div>
      </div>

      <Separator />

      {/* Additional Services */}
      <div className="space-y-3">
        <Label>Additional Services</Label>

        <div className="flex items-center justify-between p-4 border rounded-lg">
          <div className="space-y-1">
            <div className="font-semibold">Stairs Handling</div>
            <div className="text-sm text-muted-foreground">Extra charge for stairs at pickup/dropoff</div>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant="secondary">+${STAIRS_FEE}</Badge>
            <Switch
              checked={data.hasStairs}
              onCheckedChange={(checked) => {
                onChange({ hasStairs: checked })
                onEstimateChange()
              }}
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <Label>Furniture Assembly</Label>
            <Badge variant="secondary">${data.assemblyCount} × ${ASSEMBLY_RATE}</Badge>
          </div>
          <Slider
            min={0}
            max={20}
            step={1}
            value={[data.assemblyCount]}
            onValueChange={([value]) => {
              onChange({ assemblyCount: value })
              onEstimateChange()
            }}
            className="cursor-pointer"
          />
          <div className="text-center text-sm text-muted-foreground">
            {data.assemblyCount} items to assemble
          </div>
        </div>
      </div>

      <Separator />

      {/* Estimate Summary */}
      <Card className="bg-primary/5 border-primary/20">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Calculator className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg">Estimated Total</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-4xl font-bold text-primary mb-4">
            ${estimate.toFixed(2)}
          </div>
          <Alert>
            <CheckCircle className="h-4 w-4" />
            <AlertDescription>
              This is an estimate. Final price will be based on actual hours and mileage. A ${Math.min(50, estimate)} deposit is required to book.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  )
}

function ReviewStep({ data, onEdit }: { data: BookingData, onEdit: () => void }) {
  const estimate = calculateEstimate(data)

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold mb-2">Review Your Booking</h2>
        <p className="text-muted-foreground">Please review all details before proceeding to payment.</p>
      </div>

      <div className="space-y-4">
        <ReviewSection
          title="Contact Information"
          onEdit={onEdit}
          items={[
            { label: 'Name', value: data.name },
            { label: 'Email', value: data.email },
            { label: 'Phone', value: data.phone },
          ]}
        />

        <ReviewSection
          title="Move Details"
          onEdit={onEdit}
          items={[
            { label: 'Pickup', value: data.pickupAddress },
            { label: 'Dropoff', value: data.dropoffAddress },
            { label: 'Date', value: new Date(data.moveDate).toLocaleDateString() },
            { label: 'Move Type', value: data.moveType === 'heavy' ? 'Heavy/Bulky Items' : 'Standard Move' },
          ]}
        />

        <ReviewSection
          title="Services"
          onEdit={onEdit}
          items={[
            { label: 'Labor Hours', value: `${data.laborHours} hours` },
            { label: 'Truck', value: data.ownTruck ? 'Your Truck ($50)' : `Our Truck (${data.truckSize}, $${TRUCK_FEES[data.truckSize]})` },
            { label: 'Mileage', value: `${data.mileage} miles` },
            { label: 'Stairs', value: data.hasStairs ? 'Yes (+$50)' : 'No' },
            { label: 'Assembly', value: data.assemblyCount > 0 ? `${data.assemblyCount} items` : 'None' },
          ]}
        />

        <Card className="bg-primary/5 border-primary/20">
          <CardHeader>
            <CardTitle className="text-lg">Price Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <PriceRow label="Labor" value={`$${Math.max(data.laborHours * LABOR_RATE, MIN_LABOR)}`} />
            <PriceRow label="Mileage" value={`$${(data.mileage * MILEAGE_RATE).toFixed(2)}`} />
            <PriceRow label="Truck Fee" value={`$${data.ownTruck ? 50 : TRUCK_FEES[data.truckSize]}`} />
            {data.hasStairs && <PriceRow label="Stairs Fee" value={`$${STAIRS_FEE}`} />}
            {data.assemblyCount > 0 && <PriceRow label="Assembly Fee" value={`$${data.assemblyCount * ASSEMBLY_RATE}`} />}
            {data.moveType === 'heavy' && <PriceRow label="Heavy Item Fee" value={`$${HEAVY_FEE}`} />}
            <Separator />
            <div className="flex justify-between items-center pt-2">
              <span className="font-semibold text-lg">Estimated Total</span>
              <span className="font-bold text-2xl text-primary">${estimate.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center pt-2 text-sm text-muted-foreground">
              <span>Deposit Required</span>
              <span className="font-semibold">${Math.min(50, estimate)}</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function PaymentStep({
  data,
  onChange,
  onSubmit,
  loading
}: {
  data: BookingData
  onChange: (updates: Partial<BookingData>) => void
  onSubmit: () => void
  loading: boolean
}) {
  const estimate = calculateEstimate(data)
  const deposit = Math.min(50, estimate)

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold mb-2">Complete Your Booking</h2>
        <p className="text-muted-foreground">Pay the deposit to secure your moving date.</p>
      </div>

      <Card className="bg-primary/5 border-primary/20">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-sm text-muted-foreground">Deposit Amount</div>
              <div className="text-3xl font-bold text-primary">${deposit}</div>
            </div>
            <CreditCard className="h-12 w-12 text-primary/30" />
          </div>
          <div className="text-sm text-muted-foreground">
            Remaining balance (${(estimate - deposit).toFixed(2)}) will be charged after the move is completed.
          </div>
        </CardContent>
      </Card>

      <div className="space-y-3">
        <Label>Payment Method</Label>
        <div className="grid gap-3">
          <PaymentMethodCard
            selected={data.paymentMethod === 'stripe'}
            onClick={() => onChange({ paymentMethod: 'stripe' })}
            icon={<CreditCard className="h-5 w-5" />}
            title="Credit Card (Stripe)"
            description="Pay securely with any major credit card"
          />
          <PaymentMethodCard
            selected={data.paymentMethod === 'paypal'}
            onClick={() => onChange({ paymentMethod: 'paypal' })}
            icon={<Wallet className="h-5 w-5" />}
            title="PayPal"
            description="Use your PayPal account for quick payment"
          />
          <PaymentMethodCard
            selected={data.paymentMethod === 'cashapp'}
            onClick={() => onChange({ paymentMethod: 'cashapp' })}
            icon={<Wallet className="h-5 w-5" />}
            title="CashApp"
            description="Pay with CashApp (manual confirmation)"
          />
        </div>
      </div>

      <Alert>
        <CheckCircle className="h-4 w-4" />
        <AlertDescription>
          Your booking will be confirmed immediately after payment. You'll receive an email with all the details.
        </AlertDescription>
      </Alert>

      <Button
        onClick={onSubmit}
        disabled={loading}
        className="w-full"
        size="lg"
      >
        {loading ? 'Processing...' : `Pay $${deposit} and Complete Booking`}
      </Button>
    </div>
  )
}

function ReviewSection({ title, items, onEdit }: { title: string, items: { label: string, value: string }[], onEdit: () => void }) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">{title}</CardTitle>
          <Button variant="ghost" size="sm" onClick={onEdit}>
            Edit
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {items.map((item, i) => (
            <div key={i} className="flex justify-between">
              <span className="text-muted-foreground">{item.label}</span>
              <span className="font-medium">{item.value}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

function PriceRow({ label, value }: { label: string, value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  )
}

function PaymentMethodCard({
  selected,
  onClick,
  icon,
  title,
  description
}: {
  selected: boolean
  onClick: () => void
  icon: React.ReactNode
  title: string
  description: string
}) {
  return (
    <div
      onClick={onClick}
      className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
        selected ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
      }`}
    >
      <div className="flex items-start gap-3">
        <div className={selected ? 'text-primary' : 'text-muted-foreground'}>{icon}</div>
        <div className="flex-1">
          <div className="font-semibold">{title}</div>
          <div className="text-sm text-muted-foreground">{description}</div>
        </div>
        {selected && <CheckCircle className="h-5 w-5 text-primary" />}
      </div>
    </div>
  )
}

function calculateEstimate(data: BookingData): number {
  const laborCost = Math.max(data.laborHours * LABOR_RATE, MIN_LABOR)
  const mileageCost = data.mileage * MILEAGE_RATE
  const truckCost = data.ownTruck ? 50 : TRUCK_FEES[data.truckSize]
  const stairsCost = data.hasStairs ? STAIRS_FEE : 0
  const assemblyCost = data.assemblyCount * ASSEMBLY_RATE
  const heavyCost = data.moveType === 'heavy' ? HEAVY_FEE : 0
  return laborCost + mileageCost + truckCost + stairsCost + assemblyCost + heavyCost
}
