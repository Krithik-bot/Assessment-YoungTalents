// EmailJS lets the browser send an email directly (no backend of our own),
// consistent with the rest of the app having no server. The Public Key is
// not a secret in the usual sense — it only works from origins allowlisted
// in the EmailJS dashboard — but it still needs to be filled in per project.
const SERVICE_ID = 'service_gv28h7k'
const TEMPLATE_ID = 'template_ox12ow7'
const PUBLIC_KEY = 'IO-18iMAQFEVvnFho'

export async function sendHelpEmail({ name, email, message }) {
  const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      service_id: SERVICE_ID,
      template_id: TEMPLATE_ID,
      user_id: PUBLIC_KEY,
      template_params: {
        from_name: name,
        email,
        reply_to: email,
        message,
      },
    }),
  })

  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(text || `EmailJS request failed (${res.status})`)
  }
}
