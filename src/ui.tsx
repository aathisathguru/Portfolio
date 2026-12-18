import { useRef, useState, type ReactNode } from 'react'
import {
  Download,
  Minus,
  Plus,
  X,
  Maximize,
  ArrowUpRight,
  Github,
} from 'lucide-react'
import { safe, split, type Project } from './data'
export function External({
  url,
  children,
}: {
  url?: string
  children: ReactNode
}) {
  return safe(url) ? (
    <a target="_blank" rel="noopener noreferrer" href={url}>
      {children}
    </a>
  ) : null
}
export function Links({ project }: { project: Project }) {
  return (
    <>
      <External url={project.github}>
        <Github /> Repository
      </External>
      <External url={project.demo}>
        Live demo <ArrowUpRight />
      </External>
    </>
  )
}
export function Tags({ value }: { value?: string }) {
  return (
    <div className="row tags">
      {split(value).map((x) => (
        <span key={x}>{x}</span>
      ))}
    </div>
  )
}
export function DocumentView({ url, title }: { url: string; title: string }) {
  if (!url) return <p>File unavailable.</p>
  return url.split('?')[0].endsWith('.pdf') ? (
    <iframe
      loading="lazy"
      title={title}
      src={url.split('#')[0] + '#toolbar=0&view=Fit'}
    />
  ) : (
    <img loading="lazy" src={url} alt={title} />
  )
}
export function PreviewControls({
  zoom,
  setZoom,
  url,
  close,
  fullscreen,
}: {
  zoom: number
  setZoom: (value: number) => void
  url?: string
  close: () => void
  fullscreen: () => Promise<void> | undefined
}) {
  return (
    <>
      <button
        type="button"
        aria-label="Zoom out"
        disabled={zoom <= 0.5}
        onClick={() => setZoom(zoom - 0.25)}
      >
        <Minus />
      </button>
      <span>{Math.round(zoom * 100)}%</span>
      <button
        type="button"
        aria-label="Zoom in"
        disabled={zoom >= 4}
        onClick={() => setZoom(zoom + 0.25)}
      >
        <Plus />
      </button>
      {url && (
        <a href={url} download aria-label="Download">
          <Download />
        </a>
      )}
      {document.fullscreenEnabled && (
        <button
          type="button"
          aria-label="Full screen"
          onClick={async () => {
            try {
              if (document.fullscreenElement) await document.exitFullscreen()
              else await fullscreen()
            } catch {
              // The normal preview stays available when fullscreen is denied.
            }
          }}
        >
          <Maximize />
        </button>
      )}
      <button type="button" aria-label="Close" onClick={close}>
        <X />
      </button>
    </>
  )
}
export function Viewer({
  url,
  title,
  children,
  label = 'View Certificate',
}: {
  url?: string
  title: string
  children?: ReactNode
  label?: string
}) {
  const ref = useRef<HTMLDialogElement>(null),
    [zoom, set] = useState(1),
    [show, toggle] = useState(false)
  return (
    <>
      <button
        className="btn"
        onClick={() => {
          toggle(true)
          set(1)
          ref.current?.showModal()
        }}
      >
        {label} <Maximize />
      </button>
      <dialog
        ref={ref}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && document.fullscreenElement) {
            e.preventDefault()
            void document.exitFullscreen().catch(() => {})
          }
        }}
        aria-label={title}
        onClose={() => toggle(false)}
      >
        <div className="row justify-center p-3">
          <PreviewControls
            zoom={zoom}
            setZoom={set}
            url={url}
            close={() => ref.current?.close()}
            fullscreen={() =>
              ref.current?.querySelector('article')?.requestFullscreen()
            }
          />
        </div>
        <article className="overflow-auto">
          <div
            className="preview"
            style={{
              width: zoom * 100 + '%',
              height: zoom * 100 + '%',
              fontSize: zoom + 'em',
            }}
          >
            {show &&
              (children || (url && <DocumentView url={url} title={title} />))}
          </div>
        </article>
      </dialog>
    </>
  )
}
