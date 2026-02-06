'use client'

import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { MessageSquare, X, Send, Minimize2, Maximize2, Bot, User, Truck, AlertCircle } from 'lucide-react'
import { io, Socket } from 'socket.io-client'

interface ChatMessage {
  id: string
  senderRole: 'customer' | 'admin' | 'driver' | 'system' | 'ai'
  senderName?: string
  message: string
  isAiReply?: boolean
  timestamp: Date
}

interface Job {
  id: string
  idShort: string
  status: string
  pickupAddress: string
}

// WebSocket port for chat service
const CHAT_PORT = '3003'

export function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [isMinimized, setIsMinimized] = useState(false)
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [jobs, setJobs] = useState<Job[]>([])
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null)
  const [isTyping, setIsTyping] = useState(false)
  const [socket, setSocket] = useState<Socket | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  const addMessage = (msg: ChatMessage) => {
    setMessages(prev => [...prev, msg])

    // Send via socket if connected
    if (socket?.connected) {
      socket.emit('message', msg)
    }
  }

  useEffect(() => {
    // Initialize socket connection
    const newSocket = io(`/?XTransformPort=${CHAT_PORT}`)

    newSocket.on('connect', () => {
      console.log('Connected to chat server')
      setSocket(newSocket)
    })

    newSocket.on('message', (msg: ChatMessage) => {
      setMessages(prev => [...prev, msg])
    })

    newSocket.on('typing', () => {
      setIsTyping(true)
      setTimeout(() => setIsTyping(false), 3000)
    })

    // Load initial messages
    fetch('/api/chat/messages')
      .then(res => res.json())
      .then(data => setMessages(data))
      .catch(err => console.error('Failed to load messages:', err))

    // Load initial jobs
    fetch('/api/jobs/customer')
      .then(res => res.json())
      .then(data => setJobs(data.map((job: any) => ({
        id: job.id,
        idShort: job.id.slice(0, 8),
        status: job.status,
        pickupAddress: job.pickupAddress
      }))))
      .catch(err => console.error('Failed to load jobs:', err))

    // Welcome message
    setTimeout(() => {
      addMessage({
        id: 'welcome',
        senderRole: 'ai',
        senderName: 'MoveMaster Bot',
        message: '👋 Hi there! I\'m here to help you with your move. How can I assist you today?',
        isAiReply: true,
        timestamp: new Date()
      })
    }, 500)

    return () => {
      newSocket.disconnect()
    }
  }, [])

  useEffect(() => {
    // Auto-scroll to bottom when new messages arrive
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const handleSendMessage = async () => {
    if (!message.trim()) return

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      senderRole: 'customer',
      senderName: 'You',
      message: message.trim(),
      timestamp: new Date()
    }

    addMessage(userMsg)
    setMessage('')

    // Get AI response
    try {
      const response = await fetch('/api/chat/ai-response', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMsg.message,
          jobId: selectedJobId,
          conversationHistory: messages
        })
      })

      if (response.ok) {
        const data = await response.json()
        setTimeout(() => {
          addMessage({
            id: `ai-${Date.now()}`,
            senderRole: 'ai',
            senderName: 'MoveMaster Bot',
            message: data.response,
            isAiReply: true,
            timestamp: new Date()
          })
        }, 500)
      }
    } catch (error) {
      console.error('Failed to get AI response:', error)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const getAvatar = (role: string, isAi?: boolean) => {
    if (isAi) {
      return <Bot className="h-5 w-5 text-primary" />
    }
    switch (role) {
      case 'customer':
        return <User className="h-5 w-5 text-blue-500" />
      case 'admin':
        return <User className="h-5 w-5 text-purple-500" />
      case 'driver':
        return <Truck className="h-5 w-5 text-green-500" />
      case 'system':
        return <AlertCircle className="h-5 w-5 text-orange-500" />
      default:
        return <User className="h-5 w-5" />
    }
  }

  const getAvatarBackground = (role: string, isAi?: boolean) => {
    if (isAi) return 'bg-primary/10'
    switch (role) {
      case 'customer': return 'bg-blue-100 dark:bg-blue-900/20'
      case 'admin': return 'bg-purple-100 dark:bg-purple-900/20'
      case 'driver': return 'bg-green-100 dark:bg-green-900/20'
      case 'system': return 'bg-orange-100 dark:bg-orange-900/20'
      default: return 'bg-gray-100 dark:bg-gray-900/20'
    }
  }

  const filteredMessages = selectedJobId
    ? messages.filter(m => (m as any).jobId === selectedJobId || !(m as any).jobId)
    : messages.filter(m => !(m as any).jobId)

  return (
    <>
      {/* Chat Toggle Button */}
      {!isOpen && (
        <Button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-4 right-4 z-50 h-14 w-14 rounded-full shadow-lg"
          size="icon"
        >
          <MessageSquare className="h-6 w-6" />
        </Button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <Card className="fixed bottom-4 right-4 z-50 w-[380px] max-w-[calc(100vw-2rem)] shadow-2xl">
          <CardHeader className="p-4 space-y-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-primary" />
                <CardTitle className="text-lg">Support Chat</CardTitle>
                {isTyping && (
                  <Badge variant="secondary" className="animate-pulse">typing...</Badge>
                )}
              </div>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => setIsMinimized(!isMinimized)}
                >
                  {isMinimized ? <Maximize2 className="h-4 w-4" /> : <Minimize2 className="h-4 w-4" />}
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => setIsOpen(false)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Job Selector */}
            {!isMinimized && jobs.length > 0 && (
              <div className="pt-2">
                <Select
                  value={selectedJobId || 'general'}
                  onValueChange={(value) => setSelectedJobId(value === 'general' ? null : value)}
                >
                  <SelectTrigger className="h-8 text-sm">
                    <SelectValue placeholder="Select a job to discuss" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="general">General Support</SelectItem>
                    {jobs.map(job => (
                      <SelectItem key={job.id} value={job.id}>
                        {job.idShort} - {job.status}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </CardHeader>

          {!isMinimized && (
            <>
              <CardContent className="p-0">
                <ScrollArea className="h-[400px] p-4" ref={scrollRef}>
                  <div className="space-y-4">
                    {filteredMessages.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-20" />
                        <p>No messages yet</p>
                        <p className="text-sm">Start a conversation with our support team</p>
                      </div>
                    ) : (
                      filteredMessages.map((msg) => (
                        <div
                          key={msg.id}
                          className={`flex gap-3 ${msg.senderRole === 'customer' ? 'flex-row-reverse' : ''}`}
                        >
                          <Avatar className={`h-8 w-8 ${getAvatarBackground(msg.senderRole, msg.isAiReply)}`}>
                            <AvatarFallback className="p-1">
                              {getAvatar(msg.senderRole, msg.isAiReply)}
                            </AvatarFallback>
                          </Avatar>
                          <div className={`flex flex-col ${msg.senderRole === 'customer' ? 'items-end' : 'items-start'} max-w-[75%]`}>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-xs font-medium">
                                {msg.isAiReply ? 'AI Assistant' : msg.senderName || msg.senderRole}
                              </span>
                              {msg.isAiReply && (
                                <Badge variant="outline" className="text-xs py-0 h-5">AI</Badge>
                              )}
                            </div>
                            <div
                              className={`rounded-lg px-3 py-2 text-sm ${
                                msg.senderRole === 'customer'
                                  ? 'bg-primary text-primary-foreground'
                                  : 'bg-muted'
                              }`}
                            >
                              {msg.message}
                            </div>
                            <span className="text-xs text-muted-foreground mt-1">
                              {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                    {isTyping && (
                      <div className="flex gap-3">
                        <Avatar className="h-8 w-8 bg-primary/10">
                          <AvatarFallback className="p-1">
                            <Bot className="h-5 w-5 text-primary" />
                          </AvatarFallback>
                        </Avatar>
                        <div className="bg-muted rounded-lg px-3 py-2">
                          <div className="flex gap-1">
                            <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" />
                            <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce delay-100" />
                            <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce delay-200" />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </CardContent>

              <div className="p-4 border-t">
                <div className="flex gap-2">
                  <Input
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Type your message..."
                    className="flex-1"
                  />
                  <Button onClick={handleSendMessage} size="icon" disabled={!message.trim()}>
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mt-2 text-center">
                  Powered by AI • Responses may not be 100% accurate
                </p>
              </div>
            </>
          )}
        </Card>
      )}
    </>
  )
}
