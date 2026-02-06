import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    // For demo, return recent messages. In production, filter by user/job
    const messages = await db.chatMessage.findMany({
      include: {
        sender: {
          select: {
            name: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 50
    })

    const formattedMessages = messages.map(msg => ({
      id: msg.id,
      jobId: msg.jobId,
      senderRole: msg.senderRole,
      senderName: msg.sender?.name || msg.senderRole,
      message: msg.message,
      isAiReply: msg.isAiReply,
      timestamp: msg.createdAt
    }))

    return NextResponse.json(formattedMessages.reverse())
  } catch (error) {
    console.error('Error fetching messages:', error)
    return NextResponse.json([], { status: 200 })
  }
}
