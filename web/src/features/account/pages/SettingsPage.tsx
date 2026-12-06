import { useState, type ReactNode } from 'react'
import { isWaitingForTroop } from '../../../shared/access/accountAccess'
import { userRoleLabel } from '../../../shared/format/labels'
import { Button } from '../../../shared/ui/Button'
import { Card } from '../../../shared/ui/Card'
import { usePanelParam } from '../../../shared/ui/usePanelParam'
import { useHufce, useTroops } from '../../troop/api'
import { placeLabel } from '../../troop/placeLabel'
import { useMe } from '../api'
import { PasswordPanel } from '../components/PasswordPanel'
import { ProfilePanel } from '../components/ProfilePanel'

const dateFormat = new Intl.DateTimeFormat('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' })

export function SettingsPage() {
  const me = useMe()
  const troops = useTroops().data ?? []
  const hufce = useHufce().data ?? []
  const panel = usePanelParam('edycja')
  const [notice, setNotice] = useState('')

  function open(value: string) {
    setNotice('')
    panel.open(value)
  }

  return (
    <>
      <div>
        <h1 className="font-display text-display-lg">Ustawienia</h1>
        <p className="mt-1 text-body-md text-on-surface-muted">Twoje dane i hasło do logowania.</p>
      </div>

      {notice && (
        <p role="status" className="text-body-md text-status-approved">
          {notice}
        </p>
      )}

      {me.isPending && <p className="text-body-md text-on-surface-muted">Ładowanie konta…</p>}
      {me.isError && <p className="text-body-md text-status-changes">Nie udało się pobrać konta.</p>}

      {me.data && (
        <Card className="max-w-2xl">
          <dl>
            <Row label="Imię i nazwisko">{me.data.displayName}</Row>
            <Row label="Pseudonim">{me.data.nickname ?? <span className="text-on-surface-muted">brak</span>}</Row>
            <Row label="E-mail">{me.data.email}</Row>
            <Row label="Rola">{userRoleLabel[me.data.role]}</Row>
            <Row label="Przydział">
              {placeLabel(me.data, troops, hufce)}
              {isWaitingForTroop(me.data) && <span className="block text-label-sm text-on-surface-muted">Czekasz na przypisanie przez hufcowego.</span>}
            </Row>
            <Row label="Konto od">{dateFormat.format(new Date(me.data.createdAt))}</Row>
          </dl>
          <div className="flex flex-wrap gap-2 border-t border-line px-4 py-3">
            <Button variant="secondary" onClick={() => open('dane')}>
              Zmień dane
            </Button>
            <Button variant="secondary" onClick={() => open('haslo')}>
              Zmień hasło
            </Button>
          </div>
        </Card>
      )}

      {me.data && panel.value === 'dane' && <ProfilePanel me={me.data} onClose={panel.close} />}
      {panel.value === 'haslo' && (
        <PasswordPanel
          onClose={panel.close}
          onDone={() => {
            panel.close()
            setNotice('Hasło zmienione. Przy następnym logowaniu użyj nowego hasła.')
          }}
        />
      )}
    </>
  )
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 border-t border-line px-4 py-3 first:border-t-0 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4">
      <dt className="text-label-sm text-on-surface-muted">{label}</dt>
      <dd className="text-body-md text-on-surface">{children}</dd>
    </div>
  )
}
