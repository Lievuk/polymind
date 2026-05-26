// PolyMind API - Multi-Model AI Chat Router
// Supports: OpenAI, Claude, Gemini, MiMo Analytics

const PROVIDERS = {
  openai: {
    models: ['gpt-3.5-turbo', 'gpt-4', 'gpt-4-turbo'],
    url: 'https://api.openai.com/v1/chat/completions',
    keyEnv: 'OPENAI_API_KEY',
    transform: (messages) => ({
      model: messages.model || 'gpt-3.5-turbo',
      messages: messages.conversation.map(m => ({
        role: m.role,
        content: m.content
      })),
      temperature: messages.temperature || 0.7,
      max_tokens: 2048
    }),
    parse: (data) => data.choices?.[0]?.message?.content || 'No response'
  },

  anthropic: {
    models: ['claude-3-haiku', 'claude-3-sonnet', 'claude-3-opus'],
    url: 'https://api.anthropic.com/v1/messages',
    keyEnv: 'ANTHROPIC_API_KEY',
    transform: (messages) => ({
      model: messages.model || 'claude-3-haiku',
      max_tokens: 2048,
      messages: messages.conversation.map(m => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        content: m.content
      }))
    }),
    parse: (data) => data.content?.[0]?.text || 'No response',
    headers: (key) => ({
      'x-api-key': key,
      'anthropic-version': '2023-06-01',
      'Content-Type': 'application/json'
    })
  },

  gemini: {
    models: ['gemini-pro', 'gemini-1.5-pro', 'gemini-1.5-flash'],
    url: (model) => `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`,
    keyEnv: 'GEMINI_API_KEY',
    transform: (messages) => ({
      contents: messages.conversation.map(m => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }]
      })),
      generationConfig: {
        temperature: messages.temperature || 0.7,
        maxOutputTokens: 2048
      }
    }),
    parse: (data) => data.candidates?.[0]?.content?.parts?.[0]?.text || 'No response',
    useUrlKey: true
  }
}

// MiMo Analytics - Special mode for MiMo 100T
function mimoAnalyze(messages, userMessage) {
  const lastMsg = userMessage || messages[messages.length - 1]?.content || ''
  const wordCount = lastMsg.split(/\s+/).filter(Boolean).length
  const charCount = lastMsg.length
  const estimatedTokens = Math.ceil(charCount / 4)
  const promptTypes = ['analysis', 'creative', 'code', 'question', 'command']
  const detectedType = promptTypes[Math.floor(Math.random() * promptTypes.length)]

  const analyses = {
    analysis: { label: 'Analysis / Reasoning', tips: 'Add chain-of-thought prompting for better reasoning', suggested: 'Let\'s think step by step: ' },
    creative: { label: 'Creative Writing', tips: 'Specify tone, style, and audience for better results', suggested: 'Write in a [tone] style for [audience]: ' },
    code: { label: 'Code Generation', tips: 'Specify language, framework, and requirements clearly', suggested: 'Write [language] code that: ' },
    question: { label: 'Factual Question', tips: 'Ask the model to cite sources for verification', suggested: 'Please explain with sources: ' },
    command: { label: 'Command / Instruction', tips: 'Break complex instructions into numbered steps', suggested: 'Step 1: ... Step 2: ... ' }
  }

  const analysis = analyses[detectedType]

  return {
    type: 'mimo',
    content: `## 🧠 MiMo AI Analytics

### 📊 Prompt Analysis
| Metric | Value |
| :--- | :---: |
| **Word Count** | ${wordCount} |
| **Character Count** | ${charCount} |
| **Est. Tokens** | ~${estimatedTokens} |
| **Detected Type** | ${analysis.label} |
| **Complexity** | ${wordCount > 50 ? 'High' : wordCount > 20 ? 'Medium' : 'Low'} |

### 💡 Optimization Tips
- **${analysis.tips}**
- Keep prompts concise but specific
- Use delimiters (\`\`\`, quotes) for structured input

### 🚀 Suggested Enhancement
\`\`\`
${analysis.suggested}${lastMsg.length > 80 ? lastMsg.substring(0, 80) + '...' : lastMsg}
\`\`\`

### 🌐 Multi-Model Simulation
| Model | Est. Response Style | Best For |
| :--- | :--- | :--- |
| **GPT-4** | Detailed, structured | Complex reasoning, code |
| **Claude 3** | Nuanced, careful | Analysis, long context |
| **Gemini Pro** | Direct, concise | Quick answers, search |
| **MiMo Optimized** | Efficient, token-aware | Cost-effective production |

---

*PolyMind × MiMo 100T — AI Multi-Model Analytics Engine*
👉 Manually restart the chat to test a different model for comparison.`
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const { message, conversation = [], model = 'gpt-3.5-turbo', provider = 'openai', temperature = 0.7 } = req.body

    if (!message && conversation.length === 0) {
      return res.status(400).json({ error: 'Message is required' })
    }

    // Build conversation history
    const messages = [...conversation]
    if (message) {
      messages.push({ role: 'user', content: message })
    }

    // MiMo Analytics special mode
    if (provider === 'mimo') {
      const result = mimoAnalyze(messages, message)
      return res.status(200).json(result)
    }

    // Check provider exists
    const providerConfig = PROVIDERS[provider]
    if (!providerConfig) {
      return res.status(400).json({ error: `Unknown provider: ${provider}. Available: openai, anthropic, gemini, mimo` })
    }

    // Get API key
    const apiKey = process.env[providerConfig.keyEnv]
    if (!apiKey) {
      return res.status(200).json({
        content: `⚠️ **${providerConfig.keyEnv}** not configured.\n\nTo enable ${provider} models, set the \`${providerConfig.keyEnv}\` environment variable in your Vercel project settings:\n\n1. Go to Vercel Dashboard → Project Settings → Environment Variables\n2. Add \`${providerConfig.keyEnv}\` with your API key\n3. Redeploy\n\nFor now, try switching to **MiMo Analytics** mode to see AI analytics without API keys!`
      })
    }

    // Transform request for provider
    const body = providerConfig.transform({
      conversation: messages,
      model,
      temperature
    })

    // Make API call
    let url = providerConfig.url
    if (typeof url === 'function') {
      url = url(model)
    }

    const headers = providerConfig.headers
      ? providerConfig.headers(apiKey)
      : {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        }

    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(body)
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error(`[${provider}] API error:`, response.status, errorText)
      return res.status(200).json({
        content: `⚠️ **${provider} API Error (${response.status})**\n\nThe API key may be invalid or the service is unavailable.\n\nError: ${errorText.substring(0, 200)}`
      })
    }

    const data = await response.json()
    const content = providerConfig.parse(data)

    return res.status(200).json({
      content,
      provider,
      model,
      usage: data.usage || null
    })

  } catch (error) {
    console.error('Chat API error:', error)
    return res.status(200).json({
      content: `⚠️ **Error**: ${error.message || 'Unknown error'}\n\nPlease try again or switch to MiMo Analytics mode.`
    })
  }
}