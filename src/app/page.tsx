'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Truck, MapPin, Clock, Shield, DollarSign, Users, Wrench, FileText, MessageSquare, Navigation, CheckCircle, Star, ArrowRight, Phone, Mail } from 'lucide-react'
import { BookingWizard } from '@/components/booking-wizard'
import { AdminBoard } from '@/components/admin-board'
import { FleetMap } from '@/components/fleet-map'
import { InvoicePage } from '@/components/invoice-page'
import { ChatWidget } from '@/components/chat-widget'

type View = 'landing' | 'booking' | 'admin' | 'fleet' | 'invoice'

export default function Home() {
  const [currentView, setCurrentView] = useState<View>('landing')

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => setCurrentView('landing')}>
              <Truck className="h-8 w-8 text-primary" />
              <span className="text-2xl font-bold">MoveMaster Pro</span>
            </div>
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setCurrentView('booking')}
                className="hidden sm:inline-flex"
              >
                Get Quote
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentView('admin')}
                className="hidden sm:inline-flex"
              >
                Admin
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentView('fleet')}
                className="hidden sm:inline-flex"
              >
                Fleet GPS
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Navigation */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 z-50 border-t bg-background p-2">
        <div className="flex justify-around">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCurrentView('landing')}
            className={currentView === 'landing' ? 'bg-primary text-primary-foreground' : ''}
          >
            <Truck className="h-4 w-4 mr-1" />
            Home
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCurrentView('booking')}
            className={currentView === 'booking' ? 'bg-primary text-primary-foreground' : ''}
          >
            Get Quote
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCurrentView('admin')}
            className={currentView === 'admin' ? 'bg-primary text-primary-foreground' : ''}
          >
            Admin
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCurrentView('fleet')}
            className={currentView === 'fleet' ? 'bg-primary text-primary-foreground' : ''}
          >
            Fleet
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1">
        {currentView === 'landing' && <LandingPage onGetQuote={() => setCurrentView('booking')} />}
        {currentView === 'booking' && <BookingWizard onComplete={(jobId) => { setCurrentView('invoice') }} />}
        {currentView === 'admin' && <AdminBoard />}
        {currentView === 'fleet' && <FleetMap />}
        {currentView === 'invoice' && <InvoicePage onBack={() => setCurrentView('admin')} />}
      </main>

      {/* Chat Widget */}
      <ChatWidget />
    </div>
  )
}

function LandingPage({ onGetQuote }: { onGetQuote: () => void }) {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative py-20 lg:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-secondary/10" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <Badge className="text-sm py-1 px-4" variant="secondary">
              <Star className="h-4 w-4 mr-2 fill-current text-yellow-500" />
              Trusted by 10,000+ Customers
            </Badge>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight">
              Professional Moving
              <span className="text-primary block mt-2">Made Simple</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Get instant quotes, track your move in real-time, and enjoy transparent pricing.
              Your belongings are in safe hands with our licensed and insured team.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button size="lg" onClick={onGetQuote} className="text-lg px-8 py-6 h-auto">
                Get Free Quote
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button size="lg" variant="outline" className="text-lg px-8 py-6 h-auto">
                <Phone className="mr-2 h-5 w-5" />
                (555) 123-4567
              </Button>
            </div>
            <div className="flex flex-wrap justify-center gap-8 pt-8">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <span className="text-sm font-medium">Licensed & Insured</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <span className="text-sm font-medium">No Hidden Fees</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <span className="text-sm font-medium">24/7 Support</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SunRail Map Visualization */}
      <section className="py-16 bg-muted/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <Badge className="mb-4" variant="outline">Coverage Area</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Serving Central Florida</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              From downtown Orlando to the Space Coast, we've got you covered with our strategic SunRail route coverage
            </p>
          </div>
          <Card className="max-w-6xl mx-auto">
            <CardContent className="p-6">
              <div className="relative h-96 bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 rounded-lg overflow-hidden">
                {/* Simulated Map */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="relative w-full h-full p-8">
                    {/* Route Line */}
                    <div className="absolute top-1/2 left-8 right-8 h-2 bg-gradient-to-r from-blue-400 via-green-400 to-orange-400 rounded-full transform -translate-y-1/2 opacity-60" />

                    {/* Stations */}
                    {[
                      { name: 'DeBary', left: '5%', color: 'blue' },
                      { name: 'Sanford', left: '20%', color: 'blue' },
                      { name: 'Lake Mary', left: '35%', color: 'green' },
                      { name: 'Longwood', left: '50%', color: 'green' },
                      { name: 'Altamonte Springs', left: '65%', color: 'green' },
                      { name: 'Maitland', left: '75%', color: 'green' },
                      { name: 'Winter Park', left: '85%', color: 'orange' },
                      { name: 'Orlando', left: '95%', color: 'orange' },
                    ].map((station) => (
                      <div
                        key={station.name}
                        className="absolute top-1/2 transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
                        style={{ left: station.left }}
                      >
                        <div className={`w-4 h-4 rounded-full bg-${station.color}-500 border-2 border-white shadow-lg animate-pulse`} />
                        <span className="text-xs font-medium mt-2 bg-white/90 dark:bg-slate-800/90 px-2 py-1 rounded">
                          {station.name}
                        </span>
                      </div>
                    ))}

                    {/* Legend */}
                    <div className="absolute bottom-4 left-4 bg-white/90 dark:bg-slate-800/90 p-4 rounded-lg shadow-lg">
                      <h4 className="font-semibold mb-2 text-sm">Service Zones</h4>
                      <div className="space-y-1 text-xs">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full bg-blue-400" />
                          <span>Volusia County</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full bg-green-400" />
                          <span>Seminole County</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full bg-orange-400" />
                          <span>Orange County</span>
                        </div>
                      </div>
                    </div>

                    {/* Map Overlay Info */}
                    <div className="absolute top-4 right-4 bg-white/90 dark:bg-slate-800/90 p-4 rounded-lg shadow-lg max-w-xs">
                      <div className="flex items-center gap-2 mb-2">
                        <MapPin className="h-5 w-5 text-primary" />
                        <span className="font-semibold">Real-Time Tracking</span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Track your move in real-time with our GPS fleet tracking system
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <Badge className="mb-4" variant="outline">Why Choose Us</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Complete Moving Solutions</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Everything you need for a stress-free moving experience
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            <FeatureCard
              icon={<Clock className="h-8 w-8" />}
              title="On-Time Guarantee"
              description="We arrive when we say we will. Late? You get 10% off your final bill."
            />
            <FeatureCard
              icon={<Shield className="h-8 w-8" />}
              title="Full Insurance"
              description="Your belongings are protected with our comprehensive coverage options."
            />
            <FeatureCard
              icon={<DollarSign className="h-8 w-8" />}
              title="Transparent Pricing"
              description="No hidden fees. Know exactly what you'll pay before we start."
            />
            <FeatureCard
              icon={<Users className="h-8 w-8" />}
              title="Expert Team"
              description="Our movers are trained professionals with years of experience."
            />
            <FeatureCard
              icon={<Wrench className="h-8 w-8" />}
              title="Assembly Services"
              description="We disassemble and reassemble furniture at no extra cost."
            />
            <FeatureCard
              icon={<Navigation className="h-8 w-8" />}
              title="Real-Time Tracking"
              description="Track your move progress and driver location in real-time."
            />
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 bg-muted/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <Badge className="mb-4" variant="outline">Pricing</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Simple, Transparent Pricing</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Choose what works best for your move
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <PricingCard
              title="Basic Move"
              price="$100/hr"
              description="Perfect for small apartments and studio moves"
              features={[
                '2 Professional Movers',
                'Moving Truck Included',
                'Basic Protection',
                'No Stairs Fee',
                'No Assembly',
              ]}
            />
            <PricingCard
              title="Standard Move"
              price="$120/hr"
              description="Most popular choice for 1-2 bedroom homes"
              features={[
                '3 Professional Movers',
                'Large Moving Truck',
                'Full Value Protection',
                'Stairs Handling Included',
                'Furniture Assembly',
                'Real-Time Tracking',
              ]}
              popular
            />
            <PricingCard
              title="Premium Move"
              price="$150/hr"
              description="Complete service for large homes and offices"
              features={[
                '4 Professional Movers',
                'Extra-Large Truck Fleet',
                'Premium Insurance',
                'Heavy Item Specialists',
                'Complete Assembly',
                'Priority Scheduling',
                'Dedicated Coordinator',
              ]}
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <Card className="max-w-4xl mx-auto bg-gradient-to-br from-primary to-primary/80 text-primary-foreground">
            <CardContent className="p-12 text-center space-y-6">
              <h2 className="text-3xl md:text-4xl font-bold">Ready to Move?</h2>
              <p className="text-xl opacity-90">
                Get your free quote in under 2 minutes. No commitment required.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="lg" onClick={onGetQuote} variant="secondary" className="text-lg px-8 py-6 h-auto">
                  Get Free Quote Now
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
                <Button size="lg" variant="outline" className="text-lg px-8 py-6 h-auto border-primary-foreground text-primary-foreground hover:bg-primary-foreground hover:text-primary">
                  <Mail className="mr-2 h-5 w-5" />
                  Contact Us
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Truck className="h-6 w-6 text-primary" />
                <span className="text-xl font-bold">MoveMaster Pro</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Professional moving services for Central Florida. Licensed, insured, and trusted.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Services</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>Residential Moving</li>
                <li>Commercial Moving</li>
                <li>Packing Services</li>
                <li>Storage Solutions</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Company</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>About Us</li>
                <li>Careers</li>
                <li>Blog</li>
                <li>Contact</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Contact</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  (555) 123-4567
                </li>
                <li className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  info@movemasterpro.com
                </li>
                <li className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  Orlando, FL
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t mt-8 pt-8 text-center text-sm text-muted-foreground">
            <p>© 2025 MoveMaster Pro. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="text-primary mb-2">{icon}</div>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <CardDescription>{description}</CardDescription>
      </CardContent>
    </Card>
  )
}

function PricingCard({ title, price, description, features, popular }: {
  title: string
  price: string
  description: string
  features: string[]
  popular?: boolean
}) {
  return (
    <Card className={`relative ${popular ? 'border-primary border-2 shadow-lg' : ''}`}>
      {popular && (
        <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2">Most Popular</Badge>
      )}
      <CardHeader>
        <CardTitle className="text-2xl">{title}</CardTitle>
        <div className="text-3xl font-bold text-primary">{price}</div>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="space-y-3">
          {features.map((feature, i) => (
            <li key={i} className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0" />
              <span className="text-sm">{feature}</span>
            </li>
          ))}
        </ul>
        <Button className="w-full mt-6" variant={popular ? 'default' : 'outline'}>
          Choose {title}
        </Button>
      </CardContent>
    </Card>
  )
}
