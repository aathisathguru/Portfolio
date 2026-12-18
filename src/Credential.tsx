import {
  Award,
  BadgeCheck,
  BookOpen,
  FileBadge,
  Linkedin,
  ExternalLink,
} from 'lucide-react'
import type { CredentialEntry } from './data'
import { External, Tags } from './ui'
import { useCredentialPreview } from './CredentialPreview'
import './credentials.css'

const dateFormat = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'long',
  timeZone: 'UTC',
})
function DateLine({ value, label }: { value?: string; label: string }) {
  if (!value) return null
  const date = new Date(value)
  return (
    <span>
      {label}{' '}
      <time dateTime={value}>
        {Number.isNaN(date.getTime()) ? value : dateFormat.format(date)}
      </time>
    </span>
  )
}
export default function Credential({ entry: c }: { entry: CredentialEntry }) {
  const preview = useCredentialPreview(c)
  const badges = c.category === 'Digital badges'
  const Icon = badges
    ? Award
    : c.category === 'Course completion certificate'
      ? BookOpen
      : c.category === 'Professional certification'
        ? BadgeCheck
        : FileBadge
  return (
    <article className="glass credential">
      {preview.thumbnails || (
        <div className="credential-symbol" aria-hidden="true">
          <Icon />
        </div>
      )}
      <div className="credential-type">
        <Icon aria-hidden="true" />
        {c.category || 'Credential'}
      </div>

      <h3>{c.title}</h3>
      {c.organization && <em>{c.organization}</em>}
      {(c.date || c.expiry) && (
        <div className="credential-dates">
          <DateLine label="Issued" value={c.date} />
          <DateLine label="Expires" value={c.expiry} />
        </div>
      )}
      <p>{c.description}</p>
      {c.skills && <Tags value={c.skills} />}
      {(preview.action || c.linkedin || c.verify) && (
        <div className="credential-actions">
          {preview.action}
          <External url={c.linkedin}>
            <Linkedin aria-hidden="true" /> LinkedIn
          </External>
          <External url={c.verify}>
            <ExternalLink aria-hidden="true" /> Verify Credential
          </External>
        </div>
      )}
      {preview.modal}
    </article>
  )
}
