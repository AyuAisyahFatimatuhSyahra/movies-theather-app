import type { MiddlewareHandler } from 'hono'

// Define log levels
export type LogLevel = 'debug' | 'info' | 'warn' | 'error'

// Logger configuration interface
interface LoggerConfig {
  level?: LogLevel
  prettyPrint?: boolean
}

// Logger class
class Logger {
  private level: LogLevel
  private prettyPrint: boolean

  constructor(config: LoggerConfig = {}) {
    this.level = config.level || 'info'
    this.prettyPrint = config.prettyPrint || process.env.NODE_ENV !== 'production'
  }

  private getTimestamp(): string {
    return new Date().toISOString()
  }

  private formatMessage(level: LogLevel, message: string, meta?: any): string {
    if (this.prettyPrint) {
      const colorize = {
        debug: '\x1b[34m', // Blue
        info: '\x1b[32m',  // Green
        warn: '\x1b[33m',  // Yellow
        error: '\x1b[31m', // Red
        reset: '\x1b[0m'
      }
      return `${colorize[level]}[${level.toUpperCase()}]\x1b[0m [${this.getTimestamp()}] ${message} ${meta ? JSON.stringify(meta) : ''}`
    }
    return JSON.stringify({
      level,
      timestamp: this.getTimestamp(),
      message,
      ...meta
    })
  }

  debug(message: string, meta?: any): void {
    if (['debug'].includes(this.level)) {
      console.debug(this.formatMessage('debug', message, meta))
    }
  }

  info(message: string, meta?: any): void {
    if (['debug', 'info'].includes(this.level)) {
      console.info(this.formatMessage('info', message, meta))
    }
  }

  warn(message: string, meta?: any): void {
    if (['debug', 'info', 'warn'].includes(this.level)) {
      console.warn(this.formatMessage('warn', message, meta))
    }
  }

  error(message: string, meta?: any): void {
    console.error(this.formatMessage('error', message, meta))
  }

  // Hono middleware
  middleware(): MiddlewareHandler {
    return async (c, next) => {
      const start = performance.now()
      await next()
      const end = performance.now()
      
      const duration = (end - start).toFixed(2)
      const status = c.res.status
      const method = c.req.method
      const path = c.req.path
      const userAgent = c.req.header('user-agent')

      this.info(`${method} ${path}`, {
        status,
        duration: `${duration}ms`,
        userAgent
      })
    }
  }
}

// Create and export default logger instance
export const logger = new Logger({
  level: (process.env.LOG_LEVEL as LogLevel) || 'info',
  prettyPrint: process.env.NODE_ENV !== 'production'
})