import { describe, expect, it } from 'vitest'
import { formToMaterialRequest, isWebLink, linkHost, makeMaterialSchema } from './schema'

function errorPaths(kind: 'Note' | 'Link', values: { title: string; text: string; url: string }) {
  const result = makeMaterialSchema(kind).safeParse(values)
  return result.success ? [] : result.error.issues.map((issue) => issue.path.join('.'))
}

describe('material schema', () => {
  it('allows only http and https links', () => {
    expect(isWebLink('https://zhr.pl/regulamin')).toBe(true)
    expect(isWebLink('javascript:alert(1)')).toBe(false)
    expect(isWebLink('zhr.pl')).toBe(false)
  })

  it('needs text for a note and a web address for a link', () => {
    expect(errorPaths('Note', { title: 'Menu', text: ' ', url: '' })).toEqual(['text'])
    expect(errorPaths('Link', { title: 'Mapa', text: '', url: 'javascript:alert(1)' })).toEqual(['url'])
    expect(errorPaths('Link', { title: 'Mapa', text: '', url: 'https://mapa.pl' })).toEqual([])
  })

  it('sends only the field of the kind', () => {
    expect(formToMaterialRequest('Link', { title: ' Mapa ', text: 'zostaje?', url: ' https://mapa.pl ' })).toEqual({
      kind: 'Link',
      title: 'Mapa',
      text: null,
      url: 'https://mapa.pl',
    })
  })

  it('shows only the host of a link', () => {
    expect(linkHost('https://www.zhr.pl/regulamin?x=1')).toBe('www.zhr.pl')
  })
})
