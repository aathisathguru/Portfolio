import { useState } from 'react'
import { Copy, Mail, Phone, Send } from 'lucide-react'
import { profile } from './data'
const { email, phone } = profile
const setting = import.meta.env.VITE_FORMSPREE_FORM_ID?.trim() ?? ''
const formId = /^(?:https:\/\/formspree\.io\/f\/)?([a-zA-Z0-9_-]+)\/?$/.exec(
  setting,
)?.[1]
const endpoint = formId ? 'https://formspree.io/f/' + formId : null

function CopyButton({ label, value }: { label: string; value: string }) {
  const [feedback, update] = useState('')
  return (
    <button
      type="button"
      aria-label={label}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value)
          update('Copied')
        } catch {
          update('Select text to copy')
        }
      }}
    >
      <Copy />
      <span aria-live="polite">{feedback || label}</span>
    </button>
  )
}

export default function Contact() {
  const [status, set] = useState('')
  const [sending, setSending] = useState(false)
  return (
    <>
      <div className="contact-details">
        <a href={'mailto:' + email}>
          <Mail />
          {email}
        </a>
        <CopyButton label="Copy email" value={email} />
        <a href={'tel:' + phone.replaceAll(' ', '')}>
          <Phone />
          {phone}
        </a>
        <CopyButton label="Copy Number" value={phone} />
      </div>
      <form
        className="glass"
        onSubmit={async (e) => {
          e.preventDefault()
          const form = e.currentTarget
          if (sending) return
          const data = new FormData(form)
          if (data.get('_gotcha')) return
          const name = String(data.get('name')).trim()
          const message = String(data.get('message')).trim()
          if (!name || !message) {
            set('Please enter your name and a message.')
            return
          }
          if (!endpoint) {
            const body = message + '\n\n' + name + '\n' + data.get('email')
            location.href =
              'mailto:' + email + '?body=' + encodeURIComponent(body)
            set('Send the draft in your email app.')
            return
          }
          setSending(true)
          set('Sending...')
          try {
            const response = await fetch(endpoint, {
              method: 'POST',
              body: data,
              headers: { Accept: 'application/json' },
              signal: AbortSignal.timeout(15000),
              redirect: 'error',
            })
            if (response.status === 429) {
              set('Too many messages. Please wait or email me directly.')
              return
            }
            if (!response.ok) throw Error()
            const result = await response.json()
            if (result?.ok !== true) throw Error()
            form.reset()
            set('Message accepted for delivery.')
          } catch {
            set('Delivery could not be confirmed. Please email me directly.')
          } finally {
            setSending(false)
          }
        }}
      >
        <label>
          Full Name
          <input autoComplete="name" required name="name" maxLength={100} pattern=".*\S.*" />
        </label>
        <label>
          Email Address
          <input autoComplete="email" type="email" name="email" required maxLength={254} />
        </label>
        <input hidden name="_gotcha" tabIndex={-1} autoComplete="off" />
        <label>
          Message
          <textarea required name="message" maxLength={4000} rows={5} />
        </label>
        <button className="btn primary" disabled={sending}>
          {endpoint ? 'Send Message' : 'Open email draft'} <Send />
        </button>
        <p role="status">
          {status ||
            (!endpoint &&
              'This opens your email app. You can also email me directly.')}
        </p>
        {(!endpoint || status.includes('email me directly')) && (
          <a href={'mailto:' + email}>Email me directly ↗</a>
        )}
      </form>
    </>
  )
}
