import { useEffect, useRef, useState } from 'react'
import { Document, Page, pdfjs } from 'react-pdf'
import 'react-pdf/dist/Page/AnnotationLayer.css'
import 'react-pdf/dist/Page/TextLayer.css'

// pdf.js reads the file in a web worker, vite gives the worker its own url
pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString()

// pages follow the width of the panel
function useElementWidth() {
  const ref = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)

  useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return { ref, width }
}

// every page one under another, the text layer keeps the text selectable for screen readers too
export default function PdfPages({ file }: { file: Blob }) {
  const { ref, width } = useElementWidth()
  const [pageCount, setPageCount] = useState(0)

  return (
    <div ref={ref} className="flex flex-col gap-4">
      <Document
        file={file}
        onLoadSuccess={({ numPages }) => setPageCount(numPages)}
        loading={<p className="text-body-md text-on-surface-muted">Otwieranie PDF…</p>}
        error={<p className="text-body-md text-status-changes">Nie udało się otworzyć tego PDF. Pobierz plik i otwórz go na komputerze.</p>}
      >
        {width > 0 &&
          Array.from({ length: pageCount }, (_, index) => (
            <figure key={index} className="mb-4 flex flex-col gap-1.5">
              <div className="overflow-hidden rounded-sm border border-line">
                <Page pageNumber={index + 1} width={width} />
              </div>
              <figcaption className="text-center text-label-sm tabular-nums text-on-surface-muted">
                Strona {index + 1} z {pageCount}
              </figcaption>
            </figure>
          ))}
      </Document>
    </div>
  )
}
