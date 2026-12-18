import { useRef, useState } from 'react'
import { Maximize, ChevronLeft, ChevronRight } from 'lucide-react'
import { DocumentView, PreviewControls } from './ui'
import type { CredentialEntry } from './data'
export function useCredentialPreview({ files }: CredentialEntry) {
  const dialog = useRef<HTMLDialogElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const [selected, select] = useState(0)
  const [zoom, setZoom] = useState(1)
  const asset = files[selected] || files[0]
  function open(index: number) {
    select(index)
    setZoom(1)
    stage.current?.scrollTo(0, 0)
    if (!dialog.current?.open) dialog.current?.showModal()
  }
  function switchBy(step: number) {
    open((selected + step + files.length) % files.length)
  }
  if (!asset) return {}
  return {
    thumbnails: (
      <div className="credential-thumbs">
        {files.map((file, index) => (
          <button
            type="button"
            key={file.url}
            aria-label={'Preview ' + file.title}
            onClick={() => open(index)}
          >
            <DocumentView {...file} />
            {files.length > 1 && (
              <span>{file.title.replace('Salesforce Agentblazer ', '')}</span>
            )}
          </button>
        ))}
      </div>
    ),
    action: (
      <button type="button" className="btn" onClick={() => open(0)}>
        View Certificate <Maximize />
      </button>
    ),
    modal: (
      <dialog
        className="credential-viewer"
        ref={dialog}
        aria-label={asset.title}
        onKeyDown={(e) => {
          if (files.length > 1 && e.key === 'ArrowRight') switchBy(1)
          if (files.length > 1 && e.key === 'ArrowLeft') switchBy(-1)
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close()
        }}
      >
        <div
          className="credential-panel"
          ref={panel}
          onClick={(e) => {
            if (e.target === e.currentTarget) dialog.current?.close()
          }}
        >
          <div className="credential-controls">
            <PreviewControls
              zoom={zoom}
              setZoom={setZoom}
              url={asset.url}
              close={() => dialog.current?.close()}
              fullscreen={() => panel.current?.requestFullscreen()}
            />
          </div>
          <div
            className="credential-stage"
            ref={stage}
            onClick={(e) => {
              if (
                e.target === e.currentTarget ||
                (e.target as HTMLElement).classList.contains('credential-sheet')
              )
                dialog.current?.close()
            }}
          >
            <div
              className="credential-sheet"
              style={{ width: zoom * 100 + '%', height: zoom * 100 + '%' }}
            >
              {asset.url.split('?')[0].endsWith('.pdf') ? (
                <DocumentView {...asset} />
              ) : (
                <img
                  loading="lazy"
                  key={asset.url}
                  src={asset.url}
                  alt={asset.title}
                  onLoad={(e) => {
                    const img = e.currentTarget
                    img.style.width =
                      'min(100%, ' +
                      (100 * img.naturalWidth) / img.naturalHeight +
                      'cqh)'
                  }}
                />
              )}
            </div>
          </div>
          <div className="credential-caption">
            {files.length > 1 && (
              <button aria-label="Previous badge" onClick={() => switchBy(-1)}>
                <ChevronLeft />
              </button>
            )}
            <span aria-live="polite">{asset.title}</span>
            {files.length > 1 && (
              <button aria-label="Next badge" onClick={() => switchBy(1)}>
                <ChevronRight />
              </button>
            )}
          </div>
        </div>
      </dialog>
    ),
  }
}
