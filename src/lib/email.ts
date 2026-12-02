export type Email = {
  to: string
  subject: string
  text: string
  replyTo?: string
  attachments?: { filename: string; content: Buffer }[]
}

/**
 * Sends through Resend's HTTP API. Without RESEND_API_KEY the email is printed to the console
 * instead, except in Vercel production, where that would silently lose inquiries.
 */
export async function sendEmail(email: Email): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) {
    if (process.env.VERCEL_ENV === 'production') throw new Error('RESEND_API_KEY is not set')
    const files = email.attachments?.map((file) => `${file.filename} (${Math.round(file.content.length / 1024)} KB)`)
    console.info(
      [`--- email to ${email.to}`, `Subject: ${email.subject}`, `Reply-To: ${email.replyTo ?? '-'}`, '', email.text]
        .concat(files?.length ? ['', `Attachments: ${files.join(', ')}`] : [])
        .join('\n'),
    )
    return
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM,
      to: [email.to],
      subject: email.subject,
      text: email.text,
      reply_to: email.replyTo,
      attachments: email.attachments?.map((file) => ({
        filename: file.filename,
        content: file.content.toString('base64'),
      })),
    }),
    signal: AbortSignal.timeout(15_000),
  })
  if (!response.ok) throw new Error(`Resend responded ${response.status}: ${await response.text()}`)
}
