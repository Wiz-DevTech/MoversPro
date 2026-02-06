'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ArrowLeft, FileText, DollarSign, Clock, Navigation, CheckCircle, Truck, Wrench, Layers, Save, Printer, Download } from 'lucide-react'

interface InvoiceData {
  jobId: string
  customerId: string
  customerName: string
  customerEmail: string
  customerPhone: string
  pickupAddress: string
  dropoffAddress: string
  moveDate: string
  moveType: 'standard' | 'heavy'

  // Estimated (original)
  estLaborHours: number
  estMileage: number
  estTruckFee: number
  estStairsFee: number
  estAssemblyFee: number
  estHeavyFee: number
  estTotal: number

  // Actual (editable)
  actualLaborHours: number
  actualMileage: number
  actualTruckFee: number
  actualStairsFee: number
  actualAssemblyFee: number
  actualHeavyFee: number

  // Payment
  depositAmount: number
  depositPaid: boolean
  finalTotal: number
  finalPaid: boolean
  paymentMethod?: string
  finalizedAt?: string

  status: 'draft' | 'pending' | 'approved' | 'paid'
}

const LABOR_RATE = 100
const MILEAGE_RATE = 1.5

export function InvoicePage({ onBack }: { onBack: () => void }) {
  const [invoice, setInvoice] = useState<InvoiceData | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [isEditing, setIsEditing] = useState(true)

  useEffect(() => {
    // Load mock invoice data for demo
    setInvoice(getMockInvoice())
    setLoading(false)
  }, [])

  const calculateFinalTotal = (data: InvoiceData): number => {
    const laborCost = Math.max(data.actualLaborHours * LABOR_RATE, 200)
    const mileageCost = data.actualMileage * MILEAGE_RATE
    const truckCost = data.actualTruckFee
    const stairsCost = data.actualStairsFee
    const assemblyCost = data.actualAssemblyFee
    const heavyCost = data.actualHeavyFee

    return laborCost + mileageCost + truckCost + stairsCost + assemblyCost + heavyCost
  }

  const updateInvoice = (updates: Partial<InvoiceData>) => {
    if (invoice) {
      const newData = { ...invoice, ...updates }
      const finalTotal = calculateFinalTotal(newData)
      setInvoice({ ...newData, finalTotal })
    }
  }

  const handleSave = async () => {
    if (!invoice) return

    setSaving(true)
    try {
      const response = await fetch('/api/invoices/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(invoice)
      })

      if (response.ok) {
        alert('Invoice saved successfully!')
        setIsEditing(false)
      } else {
        throw new Error('Failed to save invoice')
      }
    } catch (error) {
      console.error('Failed to save invoice:', error)
      alert('Failed to save invoice. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const handleFinalize = async () => {
    if (!invoice) return

    setSaving(true)
    try {
      const response = await fetch('/api/invoices/finalize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId: invoice.jobId })
      })

      if (response.ok) {
        alert('Invoice finalized and sent to customer!')
        updateInvoice({ status: 'pending', finalizedAt: new Date().toISOString() })
        setIsEditing(false)
      } else {
        throw new Error('Failed to finalize invoice')
      }
    } catch (error) {
      console.error('Failed to finalize invoice:', error)
      alert('Failed to finalize invoice. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const handleMarkPaid = async (method: string) => {
    if (!invoice) return

    setSaving(true)
    try {
      const response = await fetch('/api/invoices/mark-paid', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId: invoice.jobId, paymentMethod: method })
      })

      if (response.ok) {
        alert('Payment recorded successfully!')
        updateInvoice({ finalPaid: true, paymentMethod: method, status: 'paid' })
      } else {
        throw new Error('Failed to record payment')
      }
    } catch (error) {
      console.error('Failed to record payment:', error)
      alert('Failed to record payment. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading invoice...</p>
        </div>
      </div>
    )
  }

  if (!invoice) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardContent className="p-12 text-center">
            <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">Invoice not found</p>
            <Button onClick={onBack} className="mt-4">Back to Admin</Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const remainingBalance = invoice.finalTotal - invoice.depositAmount

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <Button variant="ghost" onClick={onBack} className="mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Admin
        </Button>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Final Invoice</h1>
            <p className="text-muted-foreground mt-1">
              Job ID: {invoice.jobId.slice(0, 8)} • {invoice.status === 'paid' ? 'Paid' : invoice.status === 'pending' ? 'Awaiting Approval' : 'Draft'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={invoice.status === 'paid' ? 'default' : invoice.status === 'pending' ? 'secondary' : 'outline'}>
              {invoice.status === 'paid' ? '✓ Paid' : invoice.status === 'pending' ? 'Pending Approval' : 'Draft'}
            </Badge>
            <Button variant="outline" size="sm" onClick={() => window.print()}>
              <Printer className="h-4 w-4 mr-2" />
              Print
            </Button>
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Download PDF
            </Button>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Invoice */}
        <div className="lg:col-span-2 space-y-6">
          {/* Customer Info */}
          <Card>
            <CardHeader>
              <CardTitle>Customer Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">Name</Label>
                  <p className="font-medium">{invoice.customerName}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Email</Label>
                  <p className="font-medium">{invoice.customerEmail}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Phone</Label>
                  <p className="font-medium">{invoice.customerPhone}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Move Date</Label>
                  <p className="font-medium">{new Date(invoice.moveDate).toLocaleDateString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Move Details */}
          <Card>
            <CardHeader>
              <CardTitle>Move Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-start gap-2">
                <Navigation className="h-4 w-4 text-muted-foreground mt-1" />
                <div className="flex-1">
                  <Label className="text-muted-foreground">Pickup</Label>
                  <p className="font-medium">{invoice.pickupAddress}</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Truck className="h-4 w-4 text-muted-foreground mt-1" />
                <div className="flex-1">
                  <Label className="text-muted-foreground">Dropoff</Label>
                  <p className="font-medium">{invoice.dropoffAddress}</p>
                </div>
              </div>
              {invoice.moveType === 'heavy' && (
                <Badge variant="outline">Heavy/Bulky Items Move</Badge>
              )}
            </CardContent>
          </Card>

          {/* Actual Charges (Editable) */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Actual Charges</CardTitle>
                {isEditing && (
                  <Button variant="ghost" size="sm" onClick={() => setIsEditing(false)}>
                    Done Editing
                  </Button>
                )}
                {!isEditing && invoice.status !== 'paid' && (
                  <Button variant="ghost" size="sm" onClick={() => setIsEditing(true)}>
                    Edit
                  </Button>
                )}
              </div>
              <CardDescription>
                {isEditing ? 'Edit the actual hours and mileage to finalize the bill' : 'Review the final charges'}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Labor Hours */}
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label>Estimated Labor Hours</Label>
                  <p className="font-medium text-lg">{invoice.estLaborHours} hrs</p>
                  <p className="text-sm text-muted-foreground">${invoice.estLaborHours * LABOR_RATE}</p>
                </div>
                <div>
                  <Label htmlFor="actualLabor">Actual Labor Hours *</Label>
                  <Input
                    id="actualLabor"
                    type="number"
                    step="0.5"
                    min="2"
                    value={invoice.actualLaborHours}
                    onChange={(e) => updateInvoice({ actualLaborHours: parseFloat(e.target.value) || 0 })}
                    disabled={!isEditing}
                  />
                  <p className="text-sm text-muted-foreground mt-1">
                    ${Math.max(invoice.actualLaborHours * LABOR_RATE, 200).toFixed(2)} (min $200)
                  </p>
                </div>
              </div>

              <Separator />

              {/* Mileage */}
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label>Estimated Mileage</Label>
                  <p className="font-medium text-lg">{invoice.estMileage} mi</p>
                  <p className="text-sm text-muted-foreground">${(invoice.estMileage * MILEAGE_RATE).toFixed(2)}</p>
                </div>
                <div>
                  <Label htmlFor="actualMileage">Actual Mileage *</Label>
                  <Input
                    id="actualMileage"
                    type="number"
                    step="0.1"
                    min="0"
                    value={invoice.actualMileage}
                    onChange={(e) => updateInvoice({ actualMileage: parseFloat(e.target.value) || 0 })}
                    disabled={!isEditing}
                  />
                  <p className="text-sm text-muted-foreground mt-1">
                    ${(invoice.actualMileage * MILEAGE_RATE).toFixed(2)}
                  </p>
                </div>
              </div>

              <Separator />

              {/* Fixed Fees */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Truck className="h-4 w-4 text-muted-foreground" />
                    <Label>Truck Fee</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    ${invoice.actualTruckFee.toFixed(2)}
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Layers className="h-4 w-4 text-muted-foreground" />
                    <Label>Stairs Fee</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    ${invoice.actualStairsFee.toFixed(2)}
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Wrench className="h-4 w-4 text-muted-foreground" />
                    <Label>Assembly Fee</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    ${invoice.actualAssemblyFee.toFixed(2)}
                  </div>
                </div>

                {invoice.actualHeavyFee > 0 && (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      <Label>Heavy Item Fee</Label>
                    </div>
                    <div className="flex items-center gap-2">
                      ${invoice.actualHeavyFee.toFixed(2)}
                    </div>
                  </div>
                )}
              </div>

              <Separator />

              {/* Totals */}
              <div className="space-y-2 pt-2">
                <div className="flex justify-between text-lg font-bold">
                  <span>Final Total</span>
                  <span className="text-primary">${invoice.finalTotal.toFixed(2)}</span>
                </div>
                {invoice.estTotal !== invoice.finalTotal && (
                  <Alert>
                    <DollarSign className="h-4 w-4" />
                    <AlertDescription>
                      Difference from estimate: {invoice.finalTotal > invoice.estTotal ? '+' : ''}${(invoice.finalTotal - invoice.estTotal).toFixed(2)}
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          {isEditing && (
            <div className="flex gap-2">
              <Button onClick={handleSave} disabled={saving} className="flex-1">
                <Save className="h-4 w-4 mr-2" />
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
              <Button
                onClick={handleFinalize}
                disabled={saving || invoice.status !== 'draft'}
                variant="default"
                className="flex-1"
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                {saving ? 'Processing...' : 'Finalize & Send'}
              </Button>
            </div>
          )}
        </div>

        {/* Payment Summary */}
        <div className="space-y-6">
          <Card className="bg-primary/5 border-primary/20">
            <CardHeader>
              <CardTitle>Payment Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Final Total</span>
                <span className="font-bold text-lg">${invoice.finalTotal.toFixed(2)}</span>
              </div>
              <Separator />
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm text-muted-foreground">Deposit Paid</p>
                  <p className="font-medium">${invoice.depositAmount.toFixed(2)}</p>
                </div>
                {invoice.depositPaid ? (
                  <CheckCircle className="h-5 w-5 text-green-600" />
                ) : (
                  <Badge variant="outline">Unpaid</Badge>
                )}
              </div>
              <Separator />
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm text-muted-foreground">Remaining Balance</p>
                  <p className="font-bold text-xl text-primary">${remainingBalance.toFixed(2)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {invoice.status === 'pending' && !invoice.finalPaid && (
            <Card>
              <CardHeader>
                <CardTitle>Record Payment</CardTitle>
                <CardDescription>Mark the final balance as paid</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Select onValueChange={(value) => handleMarkPaid(value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select payment method" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="stripe">Credit Card (Stripe)</SelectItem>
                    <SelectItem value="paypal">PayPal</SelectItem>
                    <SelectItem value="cashapp">CashApp</SelectItem>
                    <SelectItem value="cash">Cash</SelectItem>
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>
          )}

          {invoice.finalPaid && (
            <Alert className="bg-green-50 border-green-200 dark:bg-green-900/20">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800 dark:text-green-200">
                Invoice paid in full via {invoice.paymentMethod?.toUpperCase()}
              </AlertDescription>
            </Alert>
          )}

          {/* Comparison */}
          <Card>
            <CardHeader>
              <CardTitle>Estimate vs Actual</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Estimated</span>
                <span>${invoice.estTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Actual</span>
                <span className="font-medium">${invoice.finalTotal.toFixed(2)}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-sm font-semibold">
                <span>Difference</span>
                <span className={invoice.finalTotal > invoice.estTotal ? 'text-red-600' : invoice.finalTotal < invoice.estTotal ? 'text-green-600' : ''}>
                  {invoice.finalTotal > invoice.estTotal ? '+' : ''}${(invoice.finalTotal - invoice.estTotal).toFixed(2)}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

// Mock invoice data
function getMockInvoice(): InvoiceData {
  return {
    jobId: 'job-mock-123',
    customerId: 'customer-1',
    customerName: 'John Doe',
    customerEmail: 'john@example.com',
    customerPhone: '(555) 123-4567',
    pickupAddress: '123 Main St, Orlando, FL 32801',
    dropoffAddress: '456 Oak Ave, Winter Park, FL 32789',
    moveDate: new Date().toISOString(),
    moveType: 'standard',

    // Estimated
    estLaborHours: 4,
    estMileage: 15,
    estTruckFee: 75,
    estStairsFee: 50,
    estAssemblyFee: 50,
    estHeavyFee: 0,
    estTotal: 650,

    // Actual (editable)
    actualLaborHours: 4.5,
    actualMileage: 18,
    actualTruckFee: 75,
    actualStairsFee: 50,
    actualAssemblyFee: 50,
    actualHeavyFee: 0,

    // Payment
    depositAmount: 50,
    depositPaid: true,
    finalTotal: 727,
    finalPaid: false,
    status: 'draft'
  }
}
