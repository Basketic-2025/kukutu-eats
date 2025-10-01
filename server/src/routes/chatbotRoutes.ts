import { Router, Request, Response } from 'express'
import { z } from 'zod'
import { spawn } from 'child_process'

interface ConversationMessage {
  role: 'user' | 'assistant'
  content: string
}


const router = Router()

const OFF_TOPIC_RESPONSE = 'I am not trained on this subject of matter'
const WEBSITE_KEYWORDS = [
  'kukuku',
  'kukuku eats',
  'menu',
  'bowl',
  'bowls',
  'dish',
  'dishes',
  'food',
  'ordering',
  'order',
  'orders',
  'deliver',
  'delivery',
  'deliveries',
  'cart',
  'checkout',
  'payment',
  'pay',
  'price',
  'pricing',
  'cost',
  'fees',
  'hours',
  'time',
  'schedule',
  'location',
  'address',
  'contact',
  'phone',
  'email',
  'support',
  'customer service',
  'special',
  'specials',
  'deal',
  'deals',
  'discount',
  'loyalty',
  'account',
  'hygiene',
  'drink',
  'drinks',
  'dessert',
  'desserts',
  'side',
  'sides',
  'ramen',
  'noodle',
  'noodles',
  'tea'
]
const QUESTION_PATTERN = /\?|\b(what|who|where|when|why|how|which|can|could|should|would|will|is|are|do|does|did|tell me|show me|give me|list|explain|help|recommend|price|cost)\b/i
const GREETING_PATTERN = /\b(hi|hello|hey|good (morning|afternoon|evening))\b/i
const THANKS_PATTERN = /\b(thank|thanks|appreciate|grateful|cheers)\b/i

const isWebsiteRelated = (input: string): boolean => {
  const normalized = input.toLowerCase()
  if (GREETING_PATTERN.test(normalized) || THANKS_PATTERN.test(normalized)) {
    return true
  }
  return WEBSITE_KEYWORDS.some((keyword) => normalized.includes(keyword))
}

const isQuestion = (input: string): boolean => QUESTION_PATTERN.test(input.toLowerCase())
const chatbotRequestSchema = z.object({
  message: z.string().min(1).max(1000),
  context: z.object({
    conversationHistory: z.array(z.object({
      role: z.enum(['user', 'assistant']),
      content: z.string()
    })).optional(),
    userPreferences: z.array(z.string()).optional(),
    currentPage: z.string().optional()
  }).optional()
})

// Ollama integration for local LLM
async function callOllama(message: string, context?: any): Promise<string> {
  return new Promise((resolve, reject) => {
    // Check if ollama command exists first
    const checkOllama = spawn('where', ['ollama'], {
      stdio: ['pipe', 'pipe', 'pipe']
    })

    checkOllama.on('close', (code) => {
      if (code !== 0) {
        reject(new Error('Ollama not installed'))
        return
      }

      // Ollama is available, proceed with the actual call
      const conversationContext: ConversationMessage[] = Array.isArray(context?.conversationHistory)
        ? (context.conversationHistory as ConversationMessage[])
        : []

      // Build the prompt with context
      let prompt = `You are KUKUKU Bot, a friendly and helpful AI assistant for KUKUKU EATS, a Kenyan food delivery service.

Key information about KUKUKU EATS:
- We deliver delicious Asian-inspired cuisine across Nairobi
- Our menu includes bowls, sides, drinks, and desserts
- Popular items: Miso Fire Chicken Ramen, Khao Man Gai, Katsudon, Spring Rolls, Bubble Tea
- Delivery fee: KES 200 (free over KES 2000)
- Operating hours: Daily 11 AM - 10 PM

If the user asks about topics unrelated to KUKUKU EATS or its services, respond exactly with "I am not trained on this subject of matter".

${context?.userPreferences?.length ? `User preferences: ${context.userPreferences.join(', ')}` : ''}

${conversationContext.length > 0 ? `Recent conversation:\n${conversationContext.slice(-3).map((msg) => `${msg.role}: ${msg.content}`).join('\n')}\n` : ''}

User: ${message}

Assistant: `

      const ollama = spawn('ollama', ['run', 'mistral', prompt], {
        stdio: ['pipe', 'pipe', 'pipe']
      })

      let response = ''
      let errorOutput = ''

      ollama.stdout.on('data', (data) => {
        response += data.toString()
      })

      ollama.stderr.on('data', (data) => {
        errorOutput += data.toString()
      })

      ollama.on('close', (code) => {
        if (code === 0) {
          // Clean up the response (remove the prompt and any extra formatting)
          const cleanResponse = response
            .split('Assistant: ')[1] // Remove the prompt echo
            ?.split('\n')[0] // Take first line
            ?.trim()
            || response.trim()

          resolve(cleanResponse || "I'm here to help! How can I assist you with your food order today?")
        } else {
          console.error('Ollama error:', errorOutput)
          reject(new Error(`Ollama process failed: ${errorOutput}`))
        }
      })

      ollama.on('error', (error) => {
        reject(error)
      })

      // Set timeout
      setTimeout(() => {
        ollama.kill()
        reject(new Error('Ollama request timed out'))
      }, 15000) // Reduced timeout to 15 seconds
    })

    checkOllama.on('error', () => {
      reject(new Error('Ollama not available'))
    })
  })
}

// Fallback response generation for when Ollama is not available
function generateFallbackResponse(message: string, context?: any): string {
  if (isQuestion(message) && !isWebsiteRelated(message)) {
    return OFF_TOPIC_RESPONSE
  }

  const msg = message.toLowerCase()

  // Simple keyword-based responses as fallback
  if (msg.includes('hello') || msg.includes('hi')) {
    return "Hello! I'm KUKUKU Bot, your friendly food assistant! 🍜 How can I help you today?"
  }

  if (msg.includes('menu') || msg.includes('food')) {
    return "Our menu features delicious Asian-inspired cuisine! We have bowls, sides, drinks, and desserts. Popular items include Miso Fire Chicken Ramen and Khao Man Gai. What sounds good?"
  }

  if (msg.includes('delivery') || msg.includes('time')) {
    return "We offer fast delivery across Nairobi! ASAP delivery takes 30-45 minutes, or you can schedule for later. Delivery fee is KES 200 (free over KES 2000)."
  }

  if (msg.includes('price') || msg.includes('cost')) {
    return "Our bowls start from KES 650, sides from KES 250, and drinks from KES 180. Everything is great value for fresh, quality food!"
  }

  if (msg.includes('contact') || msg.includes('phone')) {
    return "You can reach us at +254 700 000 000 or support@kukukueats.com. We're here to help!"
  }

  if (msg.includes('hours') || msg.includes('open')) {
    return "We're open daily from 11:00 AM to 10:00 PM. Perfect for any meal!"
  }

  return "I'm here to help with your food ordering needs! You can ask me about our menu, delivery, pricing, or contact information. What would you like to know?"
}

router.post('/chat', async (req: Request, res: Response) => {
  try {
    const { message, context } = chatbotRequestSchema.parse(req.body)

  if (isQuestion(message) && !isWebsiteRelated(message)) {
    return res.json({
      success: true,
      response: OFF_TOPIC_RESPONSE,
      fallback: true,
      model: 'rule-based'
    })
  }

    let response: string

    try {
      // Try to use Ollama first
      response = await callOllama(message, context)
    } catch (ollamaError: unknown) {
      const errorMessage = ollamaError instanceof Error ? ollamaError.message : String(ollamaError)
      console.log('Ollama not available, using fallback:', errorMessage)
      // Fall back to rule-based responses
      response = generateFallbackResponse(message, context)
    }

    res.json({
      success: true,
      response: response,
      model: 'mistral',
      fallback: response === generateFallbackResponse(message, context)
    })

  } catch (error) {
    console.error('Chatbot error:', error)

    res.status(500).json({
      success: false,
      error: 'Chatbot service temporarily unavailable',
      response: "I'm sorry, I'm having trouble responding right now. Please try again in a moment!"
    })
  }
})

export default router

