import { createClient } from '@supabase/supabase-js'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export async function POST(request: Request) {
  if (!request.headers.get('content-type')?.toLowerCase().includes('application/json')) {
    return Response.json({ error: 'Content-Type must be application/json.' }, { status: 415 })
  }

  let payload: unknown
  try {
    payload = await request.json()
  } catch {
    return Response.json({ error: 'Request body must be valid JSON.' }, { status: 400 })
  }

  if (!isRecord(payload)) {
    return Response.json({ error: 'Please provide name, email, subject, and message.' }, { status: 400 })
  }

  const { name: rawName, email: rawEmail, subject: rawSubject, message: rawMessage } = payload
  if (
    typeof rawName !== 'string' ||
    typeof rawEmail !== 'string' ||
    typeof rawSubject !== 'string' ||
    typeof rawMessage !== 'string'
  ) {
    return Response.json({ error: 'Please provide name, email, subject, and message.' }, { status: 400 })
  }

  const name = rawName.trim()
  const email = rawEmail.trim()
  const subject = rawSubject.trim()
  const message = rawMessage.trim()

  if (!name || !email || !subject || !message) {
    return Response.json({ error: 'All fields are required.' }, { status: 400 })
  }

  if (name.length > 100 || email.length > 254 || subject.length > 200 || message.length > 5000) {
    return Response.json({ error: 'One or more fields exceed the allowed length.' }, { status: 400 })
  }

  if (!EMAIL_PATTERN.test(email)) {
    return Response.json({ error: 'Please provide a valid email address.' }, { status: 400 })
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabasePublishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

  if (!supabaseUrl || !supabasePublishableKey) {
    console.error('Contact API is missing required Supabase environment variables.')
    return Response.json({ error: 'The contact form is not configured yet.' }, { status: 503 })
  }

  try {
    const supabase = createClient(supabaseUrl, supabasePublishableKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false,
      },
    })
    const { error } = await supabase.from('messages').insert({ name, email, subject, message })

    if (error) {
      console.error('Supabase rejected a contact message insert:', error.code)
      if (error.code === '42501') {
        return Response.json(
          {
            error:
              'Supabase is blocking contact submissions. Run the messages migration in Supabase SQL Editor to enable anonymous inserts.',
          },
          { status: 503 }
        )
      }

      return Response.json({ error: 'We could not save your message. Please try again later.' }, { status: 500 })
    }

    return Response.json({ message: 'Your message has been saved.' }, { status: 201 })
  } catch {
    console.error('Contact API could not complete its Supabase request.')
    return Response.json({ error: 'We could not save your message. Please try again later.' }, { status: 502 })
  }
}
