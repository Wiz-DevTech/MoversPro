import { createServer } from 'http'
import { Server } from 'socket.io'

const PORT = 3003

const httpServer = createServer()
const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  },
  path: '/'
})

// Store active connections and rooms
const activeUsers = new Map<string, { socketId: string, rooms: string[] }>()
const jobRooms = new Map<string, Set<string>>()

console.log(`🚀 Chat Service starting on port ${PORT}...`)

io.on('connection', (socket) => {
  console.log(`✅ Client connected: ${socket.id}`)

  // Join a job room for job-specific chat
  socket.on('join-job', (jobId: string) => {
    socket.join(`job-${jobId}`)
    jobRooms.set(`job-${jobId}`, (jobRooms.get(`job-${jobId}`) || new Set()).add(socket.id))

    // Track user rooms
    const userData = activeUsers.get(socket.id) || { socketId: socket.id, rooms: [] }
    userData.rooms.push(`job-${jobId}`)
    activeUsers.set(socket.id, userData)

    console.log(`👤 Socket ${socket.id} joined job room: ${jobId}`)
    socket.emit('joined-job', { jobId, message: `Joined job ${jobId}` })
  })

  // Leave a job room
  socket.on('leave-job', (jobId: string) => {
    socket.leave(`job-${jobId}`)
    const roomUsers = jobRooms.get(`job-${jobId}`)
    if (roomUsers) {
      roomUsers.delete(socket.id)
      if (roomUsers.size === 0) {
        jobRooms.delete(`job-${jobId}`)
      }
    }

    // Update user rooms
    const userData = activeUsers.get(socket.id)
    if (userData) {
      userData.rooms = userData.rooms.filter(r => r !== `job-${jobId}`)
      activeUsers.set(socket.id, userData)
    }

    console.log(`👤 Socket ${socket.id} left job room: ${jobId}`)
  })

  // Send message to a job room or broadcast
  socket.on('message', (data: any) => {
    console.log(`💬 Message from ${socket.id}:`, data)

    // Broadcast to everyone (general chat)
    if (!data.jobId) {
      socket.broadcast.emit('message', data)
    } else {
      // Send to specific job room
      socket.to(`job-${data.jobId}`).emit('message', data)
    }
  })

  // Typing indicator
  socket.on('typing', (data: { jobId?: string }) => {
    if (data.jobId) {
      socket.to(`job-${data.jobId}`).emit('typing', { socketId: socket.id })
    } else {
      socket.broadcast.emit('typing', { socketId: socket.id })
    }
  })

  // Driver location updates
  socket.on('driver:updateLocation', (data: { driverId: string, jobId: string, lat: number, lng: number }) => {
    console.log(`📍 Driver ${data.driverId} location update:`, { lat: data.lat, lng: data.lng })

    // Broadcast to job room (admin and customer will see this)
    socket.to(`job-${data.jobId}`).emit('driver:locationUpdate', {
      driverId: data.driverId,
      jobId: data.jobId,
      lat: data.lat,
      lng: data.lng,
      timestamp: new Date().toISOString()
    })

    // Also broadcast to admin fleet tracking
    socket.broadcast.emit('fleet:locationUpdate', {
      driverId: data.driverId,
      lat: data.lat,
      lng: data.lng,
      timestamp: new Date().toISOString()
    })
  })

  // Job status updates
  socket.on('job:statusUpdate', (data: { jobId: string, status: string }) => {
    console.log(`🔄 Job ${data.jobId} status updated to: ${data.status}`)

    // Broadcast to job room
    io.to(`job-${data.jobId}`).emit('job:statusUpdated', {
      jobId: data.jobId,
      status: data.status,
      timestamp: new Date().toISOString()
    })

    // Also notify admin board
    socket.broadcast.emit('admin:jobUpdate', {
      jobId: data.jobId,
      status: data.status,
      timestamp: new Date().toISOString()
    })
  })

  // New job notification
  socket.on('job:created', (data: { jobId: string, customerName: string }) => {
    console.log(`📋 New job created: ${data.jobId}`)

    // Notify admin
    socket.broadcast.emit('admin:newJob', {
      jobId: data.jobId,
      customerName: data.customerName,
      timestamp: new Date().toISOString()
    })
  })

  // Invoice notification
  socket.on('invoice:finalized', (data: { jobId: string, total: number }) => {
    console.log(`📄 Invoice finalized for job ${data.jobId}`)

    // Notify customer
    io.to(`job-${data.jobId}`).emit('invoice:ready', {
      jobId: data.jobId,
      total: data.total,
      timestamp: new Date().toISOString()
    })
  })

  // Payment notification
  socket.on('payment:received', (data: { jobId: string, amount: number, method: string }) => {
    console.log(`💰 Payment received for job ${data.jobId}: $${data.amount}`)

    // Notify all parties
    io.to(`job-${data.jobId}`).emit('payment:confirmed', {
      jobId: data.jobId,
      amount: data.amount,
      method: data.method,
      timestamp: new Date().toISOString()
    })
  })

  // Disconnect handler
  socket.on('disconnect', () => {
    console.log(`❌ Client disconnected: ${socket.id}`)

    // Clean up user data
    const userData = activeUsers.get(socket.id)
    if (userData) {
      userData.rooms.forEach(room => {
        const roomUsers = jobRooms.get(room)
        if (roomUsers) {
          roomUsers.delete(socket.id)
          if (roomUsers.size === 0) {
            jobRooms.delete(room)
          }
        }
      })
      activeUsers.delete(socket.id)
    }
  })

  // Error handler
  socket.on('error', (error) => {
    console.error(`❌ Socket error for ${socket.id}:`, error)
  })
})

// Start server
httpServer.listen(PORT, () => {
  console.log(`\n🎉 Chat Service running on port ${PORT}`)
  console.log(`📡 WebSocket endpoint: ws://localhost:${PORT}/`)
  console.log(`🔗 Gateway path: /?XTransformPort=${PORT}\n`)
})

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('\n🛑 SIGTERM received, shutting down gracefully...')
  httpServer.close(() => {
    console.log('✅ Chat service closed')
    process.exit(0)
  })
})

process.on('SIGINT', () => {
  console.log('\n🛑 SIGINT received, shutting down gracefully...')
  httpServer.close(() => {
    console.log('✅ Chat service closed')
    process.exit(0)
  })
})
