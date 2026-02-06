import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

// z-ai-web-dev-sdk MUST be used in backend only
// This is the server-side implementation

const aiResponseSchema = z.object({
  message: z.string().min(1),
  jobId: z.string().optional().nullable(),
  conversationHistory: z.array(z.any()).optional()
})

// AI System prompt for the moving company chatbot
const SYSTEM_PROMPT = `You are a helpful customer service assistant for MoveMaster Pro, a professional moving company in Central Florida.

Key Information:
- Company: MoveMaster Pro
- Services: Residential and commercial moving, packing, furniture assembly
- Coverage: Central Florida (Orlando, Winter Park, Lake Mary, Sanford, etc.)
- Pricing: $100/hr for labor, minimum $200, $1.50/mile, $50 truck fee
- Payment: Stripe, PayPal, CashApp accepted
- Deposit: $50 required to book
- Contact: (555) 123-4567, info@movemasterpro.com

Guidelines:
- Be friendly, professional, and helpful
- For booking questions, guide users to the booking wizard
- For price quotes, explain the pricing structure and suggest getting a quote
- For existing jobs, ask for job ID or customer info
- Keep responses concise but informative
- If you don't know something, offer to connect them with a human agent
- Use emojis occasionally to be friendly 🚚✨

Common topics to handle:
- Booking a move
- Getting a price quote
- Checking job status
- Payment questions
- Service area questions
- Scheduling changes
- Special items (pianos, safes, etc.)`

// Simple AI response generator (in production, use the actual z-ai-web-dev-sdk)
async function generateAIResponse(message: string, context?: any): Promise<string> {
  const lowerMessage = message.toLowerCase()

  // Handle common queries
  if (lowerMessage.includes('price') || lowerMessage.includes('cost') || lowerMessage.includes('quote')) {
    return `Our pricing is transparent and straightforward! 💰\n\n• Labor: $100/hour (minimum $200)\n• Mileage: $1.50/mile\n• Truck fee: $50-$100 depending on size\n• Stairs handling: $50\n• Assembly: $25 per item\n• Heavy items: +$200\n\nFor an accurate quote, I recommend using our booking wizard. It will calculate your estimate based on your specific needs! Would you like to start a booking?`
  }

  if (lowerMessage.includes('book') || lowerMessage.includes('schedule') || lowerMessage.includes('reserve')) {
    return `Great choice! 🚚 I'd be happy to help you book your move.\n\nYou can use our booking wizard to:\n• Enter your move details\n• Select services you need\n• Get an instant estimate\n• Pay your deposit and confirm\n\nClick "Get Quote" on our homepage to get started, or I can answer any questions you have about the process!`
  }

  if (lowerMessage.includes('service') || lowerMessage.includes('area') || lowerMessage.includes('location')) {
    return `We serve the entire Central Florida area! 📍\n\nOur coverage includes:\n• Orlando\n• Winter Park\n• Lake Mary\n• Sanford\n• Altamonte Springs\n• Maitland\n• And surrounding areas\n\nWe're strategically positioned along the SunRail route for efficient service. Are you moving within our service area?`
  }

  if (lowerMessage.includes('status') || lowerMessage.includes('track') || lowerMessage.includes('where')) {
    return `To check your job status, I'll need your job ID or the email address you used when booking. 🔍\n\nOnce I have that information, I can tell you:\n• Current status (pending, scheduled, in transit, etc.)\n• Assigned driver\n• Estimated arrival time\n\nCould you please provide your job ID or booking email?`
  }

  if (lowerMessage.includes('payment') || lowerMessage.includes('pay') || lowerMessage.includes('deposit')) {
    return `We offer flexible payment options! 💳\n\n• Deposit: $50 required to book (deducted from final total)\n• Final payment: Due after move completion\n\nAccepted payment methods:\n• Credit/Debit Card (Stripe)\n• PayPal\n• CashApp\n• Cash\n\nYour final invoice will be based on actual hours and mileage. You can review and approve it before final payment!`
  }

  if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
    return `Hello! 👋 Welcome to MoveMaster Pro! I'm here to help you with all your moving needs.\n\nHow can I assist you today?\n• Get a price quote\n• Book a move\n• Check job status\n• Ask about our services\n• Payment questions`
  }

  if (lowerMessage.includes('thank')) {
    return `You're welcome! 😊 Is there anything else I can help you with? I'm here whenever you need assistance with your move!`
  }

  if (lowerMessage.includes('piano') || lowerMessage.includes('safe') || lowerMessage.includes('heavy')) {
    return `Great question! We handle special items with extra care. 🎹\n\nFor heavy or delicate items like:\n• Pianos\n• Gun safes\n• Hot tubs\n• Large furniture\n\nWe charge an additional $200 heavy item fee and ensure our most experienced team handles your items with proper equipment. Please mention these items during booking so we can prepare!`
  }

  if (lowerMessage.includes('cancel') || lowerMessage.includes('change') || lowerMessage.includes('reschedule')) {
    return `I understand plans can change! 📅\n\nTo modify or cancel your booking, please:\n• Call us at (555) 123-4567, or\n• Reply with your job ID and I'll connect you with our team\n\nWe'll do our best to accommodate changes, though please note:\n• Cancellations within 24 hours may incur a fee\n• Rescheduling depends on availability\n\nWhat's your job ID?`
  }

  // Default response
  return `Thanks for reaching out! I'm here to help with your moving needs. 🚚\n\nI can assist with:\n• Getting a price quote\n• Booking a move\n• Checking job status\n• Questions about our services\n• Payment information\n\nWhat would you like to know more about? Or feel free to ask me anything specific about your move!`
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { message, jobId, conversationHistory } = aiResponseSchema.parse(body)

    // Generate AI response
    const response = await generateAIResponse(message, { jobId, conversationHistory })

    // Save the AI response to the database if it's linked to a job
    if (jobId) {
      try {
        // Find a customer to associate with (simplified for demo)
        const { db } = await import('@/lib/db')
        const job = await db.job.findUnique({
          where: { id: jobId },
          include: { customer: true }
        })

        if (job) {
          await db.chatMessage.create({
            data: {
              jobId: job.id,
              senderId: job.customerId,
              senderRole: 'ai',
              message: response,
              isAiReply: true
            }
          })
        }
      } catch (dbError) {
        console.error('Error saving AI message:', dbError)
        // Continue even if save fails
      }
    }

    return NextResponse.json({
      response,
      isAiReply: true
    })
  } catch (error) {
    console.error('Error generating AI response:', error)

    // Fallback response
    return NextResponse.json({
      response: 'I apologize, but I\'m having trouble processing your request right now. Please try again or call us at (555) 123-4567 for immediate assistance.',
      isAiReply: true
    })
  }
}
