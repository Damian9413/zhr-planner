import { describe, expect, it } from 'vitest'
import { createSession, parseStoredSession, readTokenClaims } from './session'

function fakeToken(payload: object) {
  const body = btoa(JSON.stringify(payload)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
  return `header.${body}.signature`
}

const leaderToken = fakeToken({
  'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier': '1',
  troopId: '7',
})

describe('session', () => {
  it('reads claims from the jwt payload', () => {
    expect(readTokenClaims(leaderToken)).toMatchObject({ troopId: '7' })
    expect(readTokenClaims('not-a-token')).toEqual({})
  })

  it('builds a session from the login response and the token', () => {
    const session = createSession(
      { token: leaderToken, role: 'Druzynowy', expiresAt: '2027-01-20T10:00:00Z' },
      'druzynowy@example.com',
    )

    expect(session).toMatchObject({
      role: 'Druzynowy',
      email: 'druzynowy@example.com',
      userId: 1,
      troopId: 7,
      hufiecId: null,
    })
  })

  it('drops a stored session after expiresAt', () => {
    const stored = JSON.stringify({
      token: leaderToken,
      role: 'Druzynowy',
      expiresAt: '2027-01-20T10:00:00Z',
      email: 'druzynowy@example.com',
      userId: 1,
      troopId: 7,
      hufiecId: null,
    })

    expect(parseStoredSession(stored, Date.parse('2027-01-20T09:59:00Z'))).not.toBeNull()
    expect(parseStoredSession(stored, Date.parse('2027-01-20T10:00:00Z'))).toBeNull()
  })

  it('ignores broken stored text', () => {
    expect(parseStoredSession('{broken')).toBeNull()
    expect(parseStoredSession(JSON.stringify({ token: 'x' }))).toBeNull()
  })
})
