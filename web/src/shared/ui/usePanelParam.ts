import { useSearchParams } from 'react-router'

// the new value opens an empty form, an id opens that item, anything else opens nothing
export function panelItem<T extends { id: number }>(value: string | null, items: T[], newValue = 'nowy') {
  if (value === newValue) return { isOpen: true, item: undefined }
  const item = items.find((entry) => String(entry.id) === value)
  return { isOpen: item !== undefined, item }
}

// the open panel lives in the url: ?name=value, so back closes it and a refresh keeps it
export function usePanelParam(name: string, extraKeys: string[] = []) {
  const [params, setParams] = useSearchParams()

  function update(value: string | null) {
    setParams((current) => {
      const next = new URLSearchParams(current)
      for (const key of [name, ...extraKeys]) next.delete(key)
      if (value !== null) next.set(name, value)
      return next
    })
  }

  return {
    value: params.get(name),
    params,
    open: (value: string) => update(value),
    close: () => update(null),
  }
}
