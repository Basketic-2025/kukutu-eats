import http from 'node:http'

import app from './app'
import env from './config/env'

const server = http.createServer(app)

server.listen(env.port, () => {
  console.log(`🚀 KUKUKU EATS API running on port ${env.port}`)
})

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled rejection', reason)
})

process.on('uncaughtException', (error) => {
  console.error('Uncaught exception', error)
})
