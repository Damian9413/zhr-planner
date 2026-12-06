import { useQuery } from '@tanstack/react-query'
import { lazy, Suspense, useEffect, useMemo } from 'react'
import { useApiBlob } from '../auth/useApi'
import { Button } from './Button'
import { SidePanel } from './SidePanel'

const PdfPages = lazy(() => import('./PdfPages'))

type FilePreviewPanelProps = {
  title: string
  fileName: string
  contentType: string
  path: string
  onDownload: () => void
  onClose: () => void
}

// a pdf or an image in the side panel, the file comes with the token like a download
export function FilePreviewPanel({ title, fileName, contentType, path, onDownload, onClose }: FilePreviewPanelProps) {
  const download = useApiBlob()
  const file = useQuery({ queryKey: ['file-preview', path], queryFn: () => download(path), staleTime: Infinity, gcTime: 60_000 })
  const isPdf = contentType === 'application/pdf'
  const imageUrl = useMemo(() => (file.data && !isPdf ? URL.createObjectURL(file.data) : null), [file.data, isPdf])

  // the browser frees the image when the panel closes
  useEffect(() => () => {
    if (imageUrl) URL.revokeObjectURL(imageUrl)
  }, [imageUrl])

  return (
    <SidePanel
      eyebrow="Podgląd pliku"
      title={title}
      subtitle={fileName}
      footer={
        <Button variant="secondary" onClick={onDownload}>
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">download</span>
          Pobierz
        </Button>
      }
      onClose={onClose}
    >
      {file.isPending && <p className="text-body-md text-on-surface-muted">Pobieranie pliku…</p>}
      {file.isError && <p className="text-body-md text-status-changes">Nie udało się pobrać pliku.</p>}
      {file.data && isPdf && (
        <Suspense fallback={<p className="text-body-md text-on-surface-muted">Ładowanie podglądu PDF…</p>}>
          <PdfPages file={file.data} />
        </Suspense>
      )}
      {imageUrl && <img src={imageUrl} alt={title} className="mx-auto max-w-full rounded-sm border border-line" />}
    </SidePanel>
  )
}
