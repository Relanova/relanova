import { emailDiagnostic } from '../_shared/email-diagnostics.ts'
import * as React from 'npm:react@18.3.1'
import { renderAsync } from 'npm:@react-email/components@0.0.22'
import { createClient } from 'npm:@supabase/supabase-js@2'
import { TEMPLATES } from '../_shared/transactional-email-templates/registry.ts'
import { z } from 'npm:zod@3.25.76'

// Configuration baked in at scaffold time — do NOT change these manually.
// To update, re-run the email domain setup flow.
const SITE_NAME = "relanova"
// SENDER_DOMAIN is the verified sender subdomain FQDN (e.g., "notify.example.com").
// It MUST match the subdomain delegated to Lovable's nameservers — never the root domain.
// The email API looks up this exact domain; a mismatch causes "No email domain record found".
const SENDER_DOMAIN = "notify.www.relanova.be"
// FROM_DOMAIN is the domain shown in the From: header (e.g., "example.com").
// When display_from_root is enabled, this can be the root domain for cleaner branding,
// even though actual sending uses the subdomain above.
const FROM_DOMAIN = "www.relanova.be"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
}

// Generate a cryptographically random 32-byte hex token
function generateToken(): string {
  const bytes = new Uint8Array(32)
  crypto.getRandomValues(bytes)
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

const requestSchema = z.object({
  templateName: z.enum(['contact-confirmation', 'contact-notification']).optional(),
  template_name: z.enum(['contact-confirmation', 'contact-notification']).optional(),
  submissionId: z.string().uuid().optional(),
  idempotencyKey: z.string().max(100).optional(),
  idempotency_key: z.string().max(100).optional(),
})

const notificationSchema = z.object({
  name: z.string().trim().min(1).max(200),
  email: z.string().trim().email().max(254),
  phone: z.string().max(100).nullable().optional(),
  company: z.string().max(300).nullable().optional(),
  service: z.string().max(300).nullable().optional(),
  message: z.string().trim().min(50).max(10000),
})

// A stored enquiry can trigger its owner notification once, shortly after submission.
const NOTIFY_WINDOW_MS = 15 * 60 * 1000

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }
  if (req.method !== 'POST') return jsonResponse({ error: 'Method not allowed' }, 405)

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

  if (!supabaseUrl || !supabaseServiceKey) {
    emailDiagnostic('error', 'Missing required environment variables')
    return new Response(
      JSON.stringify({ error: 'Server configuration error' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
  }

  // Parse request body
  let templateName: string
  let submissionId: string | undefined
  let idempotencyKey: string
  let messageId: string
  let templateData: Record<string, unknown> = {}
  try {
    const parsed = requestSchema.safeParse(await req.json())
    if (!parsed.success) return jsonResponse({ error: 'Invalid email request' }, 400)
    const body = parsed.data
    templateName = body.templateName || body.template_name || ''
    // Accept the existing live form's event key during the frontend rollout.
    const legacyId = (body.idempotencyKey || body.idempotency_key || '').replace(/^contact-notify-/, '')
    const validLegacyId = z.string().uuid().safeParse(legacyId)
    submissionId = body.submissionId || (validLegacyId.success ? validLegacyId.data : undefined)
    messageId = crypto.randomUUID()
    idempotencyKey = messageId
  } catch {
    return new Response(
      JSON.stringify({ error: 'Invalid JSON in request body' }),
      {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
  }

  if (!templateName) {
    return new Response(
      JSON.stringify({ error: 'templateName is required' }),
      {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
  }

  // 1. Look up template from registry (early — needed to resolve recipient)
  const template = TEMPLATES[templateName]

  if (!template) {
    emailDiagnostic('error', 'Template not found in registry')
    return new Response(
      JSON.stringify({
        error: `Template '${templateName}' not found. Available: ${Object.keys(TEMPLATES).join(', ')}`,
      }),
      {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
  }

  // Create Supabase client with service role (bypasses RLS)
  const supabase = createClient(supabaseUrl, supabaseServiceKey)
  let effectiveRecipient: string
  if (templateName === 'contact-notification') {
    // Public callers can only notify the fixed owner about a stored enquiry.
    if (!template.to) return jsonResponse({ error: 'Notification recipient unavailable' }, 500)
    if (!submissionId) return jsonResponse({ error: 'submissionId is required' }, 400)
    const { data: submission, error } = await supabase.from('contact_submissions')
      .select('name, email, phone, company, service, message, created_at, notified_at')
      .eq('id', submissionId).maybeSingle()
    if (error) {
      emailDiagnostic('error', 'Contact submission lookup failed')
      return jsonResponse({ error: 'Failed to prepare notification' }, 500)
    }
    const validated = notificationSchema.safeParse(submission)
    if (!validated.success) return jsonResponse({ error: 'Invalid contact submission' }, 400)
    // One notification per enquiry, and only right after it was submitted.
    const createdAt = Date.parse(String(submission?.created_at ?? ''))
    if (submission?.notified_at || !(Date.now() - createdAt < NOTIFY_WINDOW_MS)) {
      return jsonResponse({ error: 'Invalid contact submission' }, 400)
    }
    templateData = validated.data
    effectiveRecipient = template.to
    idempotencyKey = `contact-notify-${submissionId}`
  } else {
    // An anonymous key is not a verified recipient. Never use a body address.
    const authorization = req.headers.get('Authorization') || ''
    const match = authorization.match(/^Bearer\s+(\S+)$/i)
    if (!match) return jsonResponse({ error: 'Verified sign-in required' }, 401)
    const { data, error } = await supabase.auth.getUser(match[1])
    const user = data?.user
    if (error || !user) return jsonResponse({ error: 'Verified sign-in required' }, 401)
    const email = z.string().email().safeParse(user.email)
    if (!user.email_confirmed_at || !email.success) {
      return jsonResponse({ error: 'Verified email required' }, 403)
    }
    effectiveRecipient = email.data
    // The visitor receives fixed copy only, never caller-written name/message.
    templateData = {}
    idempotencyKey = `contact-confirm-${user.id}-${new Date().toISOString().slice(0, 10)}`
  }

  // 2. Check suppression list (fail-closed: if we can't verify, don't send)
  const { data: suppressed, error: suppressionError } = await supabase
    .from('suppressed_emails')
    .select('id')
    .eq('email', effectiveRecipient.toLowerCase())
    .maybeSingle()

  if (suppressionError) {
    emailDiagnostic('error', 'Suppression check failed - refusing to send')
    return new Response(
      JSON.stringify({ error: 'Failed to verify suppression status' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
  }

  if (suppressed) {
    // Log the suppressed attempt
    await supabase.from('email_send_log').insert({
      message_id: messageId,
      template_name: templateName,
      recipient_email: effectiveRecipient,
      status: 'suppressed',
    })

    // Same response as a normal send: callers never learn suppression status.
    emailDiagnostic('log', 'Email suppressed')
    return new Response(
      JSON.stringify({ success: true }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
  }

  // 3. Get or create unsubscribe token (one token per email address)
  const normalizedEmail = effectiveRecipient.toLowerCase()
  let unsubscribeToken: string

  // Check for existing token for this email
  const { data: existingToken, error: tokenLookupError } = await supabase
    .from('email_unsubscribe_tokens')
    .select('token, used_at')
    .eq('email', normalizedEmail)
    .maybeSingle()

  if (tokenLookupError) {
    emailDiagnostic('error', 'Token lookup failed')
    await supabase.from('email_send_log').insert({
      message_id: messageId,
      template_name: templateName,
      recipient_email: effectiveRecipient,
      status: 'failed',
      error_message: 'Failed to look up unsubscribe token',
    })
    return new Response(
      JSON.stringify({ error: 'Failed to prepare email' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
  }

  if (existingToken && !existingToken.used_at) {
    // Reuse existing unused token
    unsubscribeToken = existingToken.token
  } else if (!existingToken) {
    // Create new token — upsert handles concurrent inserts gracefully
    unsubscribeToken = generateToken()
    const { error: tokenError } = await supabase
      .from('email_unsubscribe_tokens')
      .upsert(
        { token: unsubscribeToken, email: normalizedEmail },
        { onConflict: 'email', ignoreDuplicates: true }
      )

    if (tokenError) {
      emailDiagnostic('error', 'Failed to create unsubscribe token')
      await supabase.from('email_send_log').insert({
        message_id: messageId,
        template_name: templateName,
        recipient_email: effectiveRecipient,
        status: 'failed',
        error_message: 'Failed to create unsubscribe token',
      })
      return new Response(
        JSON.stringify({ error: 'Failed to prepare email' }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      )
    }

    // If another request raced us, our upsert was silently ignored.
    // Re-read to get the actual stored token.
    const { data: storedToken, error: reReadError } = await supabase
      .from('email_unsubscribe_tokens')
      .select('token')
      .eq('email', normalizedEmail)
      .maybeSingle()

    if (reReadError || !storedToken) {
      emailDiagnostic('error', 'Failed to read back unsubscribe token after upsert')
      await supabase.from('email_send_log').insert({
        message_id: messageId,
        template_name: templateName,
        recipient_email: effectiveRecipient,
        status: 'failed',
        error_message: 'Failed to confirm unsubscribe token storage',
      })
      return new Response(
        JSON.stringify({ error: 'Failed to prepare email' }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      )
    }
    unsubscribeToken = storedToken.token
  } else {
    // Token exists but is already used — email should have been caught by suppression check above.
    // This is a safety fallback; log and skip sending.
    emailDiagnostic('warn', 'Unsubscribe token already used but email not suppressed')
    await supabase.from('email_send_log').insert({
      message_id: messageId,
      template_name: templateName,
      recipient_email: effectiveRecipient,
      status: 'suppressed',
      error_message:
        'Unsubscribe token used but email missing from suppressed list',
    })
    return new Response(
      JSON.stringify({ success: true }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
  }

  // 4. Render React Email template to HTML and plain text
  const html = await renderAsync(
    React.createElement(template.component, templateData)
  )
  const plainText = await renderAsync(
    React.createElement(template.component, templateData),
    { plainText: true }
  )

  // Resolve subject — supports static string or dynamic function
  const resolvedSubject =
    typeof template.subject === 'function'
      ? template.subject(templateData)
      : template.subject

  // 5. Enqueue the pre-rendered email for async processing by the dispatcher.
  // The dispatcher (process-email-queue) handles sending, retries, and rate-limit backoff.

  // Log pending BEFORE enqueue so we have a record even if enqueue crashes
  await supabase.from('email_send_log').insert({
    message_id: messageId,
    template_name: templateName,
    recipient_email: effectiveRecipient,
    status: 'pending',
  })

  if (templateName === 'contact-notification') {
    // Atomic claim: concurrent or repeated requests for the same enquiry send nothing.
    const { data: claimed, error: claimError } = await supabase.from('contact_submissions')
      .update({ notified_at: new Date().toISOString() })
      .eq('id', submissionId).is('notified_at', null).select('id').maybeSingle()
    if (claimError || !claimed) return jsonResponse({ error: 'Invalid contact submission' }, 400)
  }

  const { error: enqueueError } = await supabase.rpc('enqueue_email', {
    queue_name: 'transactional_emails',
    payload: {
      message_id: messageId,
      to: effectiveRecipient,
      from: `${SITE_NAME} <noreply@${FROM_DOMAIN}>`,
      sender_domain: SENDER_DOMAIN,
      subject: resolvedSubject,
      html,
      text: plainText,
      purpose: 'transactional',
      label: templateName,
      idempotency_key: idempotencyKey,
      unsubscribe_token: unsubscribeToken,
      queued_at: new Date().toISOString(),
    },
  })

  if (enqueueError) {
    emailDiagnostic('error', 'Failed to enqueue email')
    if (templateName === 'contact-notification') {
      await supabase.from('contact_submissions').update({ notified_at: null }).eq('id', submissionId)
    }

    await supabase.from('email_send_log').insert({
      message_id: messageId,
      template_name: templateName,
      recipient_email: effectiveRecipient,
      status: 'failed',
      error_message: 'Failed to enqueue email',
    })

    return new Response(JSON.stringify({ error: 'Failed to enqueue email' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  emailDiagnostic('log', 'Transactional email enqueued')

  return new Response(
    JSON.stringify({ success: true }),
    {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    }
  )
})
