import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { isWaitingForTroop } from '../../../shared/access/accountAccess'
import { ApiError } from '../../../shared/api/apiClient'
import { formErrorText } from '../../../shared/api/formErrors'
import type { UserResponse } from '../../../shared/api/types'
import { useAuth } from '../../../shared/auth/AuthContext'
import { userRoleLabel } from '../../../shared/format/labels'
import { Button } from '../../../shared/ui/Button'
import { Card } from '../../../shared/ui/Card'
import { Chip } from '../../../shared/ui/Chip'
import { ConfirmDialog } from '../../../shared/ui/ConfirmDialog'
import { panelItem, usePanelParam } from '../../../shared/ui/usePanelParam'
import { useHufce, useTroops } from '../../troop/api'
import { placeLabel } from '../../troop/placeLabel'
import { useDeleteUser, useSetUserActive, useUsers } from '../api'
import { UserPanel } from '../components/UserPanel'

const filters = [
  { id: null, label: 'Wszyscy', matches: () => true },
  { id: 'czekajace', label: 'Czekają na drużynę', matches: (user: UserResponse) => user.isActive && isWaitingForTroop(user) },
  { id: 'zablokowane', label: 'Zablokowane', matches: (user: UserResponse) => !user.isActive },
] as const

export function UsersPage() {
  const { session } = useAuth()
  const users = useUsers()
  const troops = useTroops().data ?? []
  const hufce = useHufce().data ?? []
  const setActive = useSetUserActive()
  const remove = useDeleteUser()
  const [toBlock, setToBlock] = useState<UserResponse | null>(null)
  const [toDelete, setToDelete] = useState<UserResponse | null>(null)
  const [searchParams, setSearchParams] = useSearchParams()
  const panel = usePanelParam('uzytkownik')

  const list = users.data ?? []
  const filter = filters.find((item) => item.id === searchParams.get('filtr')) ?? filters[0]
  const visible = list.filter(filter.matches)
  const editing = panelItem(panel.value, list)
  const myId = session?.userId ?? null

  function selectFilter(id: string | null) {
    setSearchParams((current) => {
      const next = new URLSearchParams(current)
      if (id) next.set('filtr', id)
      else next.delete('filtr')
      return next
    })
  }

  // an account that wrote review notes cannot be deleted, the api says 409
  const deleteError =
    remove.error instanceof ApiError && remove.error.status === 409
      ? 'To konto ma historię planów (uwagi albo wysłane wersje), więc możesz je tylko zablokować.'
      : formErrorText(remove.error)

  return (
    <>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-display-lg">Użytkownicy</h1>
          <p className="mt-1 text-body-md text-on-surface-muted">
            {session?.role === 'KomendantChoragwi' ? 'Wszystkie konta w chorągwi.' : 'Konta z twojego hufca i nowe konta, które czekają na drużynę.'}
          </p>
        </div>
        <Button onClick={() => panel.open('nowy')}>
          <span className="material-symbols-outlined" aria-hidden="true">person_add</span>
          Nowe konto
        </Button>
      </div>

      <div className="flex flex-wrap gap-1 self-start rounded-md bg-surface-subtle p-1">
        {filters.map((item) => (
          <Chip key={item.label} label={item.label} count={list.filter(item.matches).length} active={filter.id === item.id} onClick={() => selectFilter(item.id)} />
        ))}
      </div>

      <Card className="relative overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-line bg-surface-subtle text-label-sm text-on-surface-muted">
              <th className="px-4 py-2.5 font-medium">Osoba</th>
              <th className="px-4 py-2.5 font-medium">Rola</th>
              <th className="px-4 py-2.5 font-medium">Przydział</th>
              <th className="px-4 py-2.5 font-medium">Stan</th>
              <th className="px-4 py-2.5 font-medium">
                <span className="sr-only">Akcje</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {users.isPending && <MessageRow>Ładowanie kont…</MessageRow>}
            {users.isError && !users.data && <MessageRow>Nie udało się pobrać kont.</MessageRow>}
            {users.isSuccess && visible.length === 0 && <MessageRow>{list.length === 0 ? 'Nie ma jeszcze żadnych kont.' : 'Żadne konto nie pasuje do filtra.'}</MessageRow>}
            {visible.map((user) => {
              const isSelf = user.id === myId
              const waiting = user.isActive && isWaitingForTroop(user)
              return (
                <tr key={user.id} className="border-t border-line align-top first:border-t-0">
                  <td className="px-4 py-3">
                    <p className="text-body-md text-on-surface">
                      {user.displayName}
                      {user.nickname && <span className="text-on-surface-muted"> „{user.nickname}”</span>}
                      {isSelf && <span className="text-label-sm text-on-surface-muted"> (ty)</span>}
                    </p>
                    <p className="text-label-sm text-on-surface-muted">{user.email}</p>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-body-md text-on-surface">{userRoleLabel[user.role]}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-body-md text-on-surface">{placeLabel(user, troops, hufce)}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-label-sm">
                    {!user.isActive ? (
                      <span className="text-status-changes">Zablokowane</span>
                    ) : waiting ? (
                      <span className="text-status-review">Czeka na drużynę</span>
                    ) : (
                      <span className="text-on-surface-muted">Aktywne</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" onClick={() => panel.open(String(user.id))}>
                        {waiting ? 'Przypisz' : 'Edytuj'}
                      </Button>
                      {!isSelf && (
                        <>
                          {user.isActive ? (
                            <Button variant="ghost" onClick={() => setToBlock(user)}>
                              Zablokuj
                            </Button>
                          ) : (
                            <Button variant="ghost" disabled={setActive.isPending} onClick={() => setActive.mutate({ userId: user.id, isActive: true })}>
                              Odblokuj
                            </Button>
                          )}
                          <Button variant="ghost" onClick={() => setToDelete(user)}>
                            Usuń
                          </Button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </Card>

      {editing.isOpen && <UserPanel key={panel.value} user={editing.item} isSelf={editing.item?.id === myId} troops={troops} hufce={hufce} onClose={panel.close} />}

      <ConfirmDialog
        open={toBlock !== null}
        title="Zablokować konto?"
        confirmLabel="Zablokuj"
        pending={setActive.isPending}
        error={formErrorText(setActive.error)}
        onCancel={() => {
          setToBlock(null)
          setActive.reset()
        }}
        onConfirm={() => toBlock && setActive.mutate({ userId: toBlock.id, isActive: false }, { onSuccess: () => setToBlock(null) })}
      >
        <p className="text-body-md text-on-surface-muted">
          {toBlock?.displayName} nie zaloguje się, dopóki nie odblokujesz konta. Jego uwagi zostają w historii planów. Jeśli jest teraz zalogowany, straci dostęp,
          gdy skończy się jego sesja.
        </p>
      </ConfirmDialog>

      <ConfirmDialog
        open={toDelete !== null}
        title="Usunąć konto?"
        confirmLabel="Usuń konto"
        confirmTwice
        pending={remove.isPending}
        error={deleteError}
        onCancel={() => {
          setToDelete(null)
          remove.reset()
        }}
        onConfirm={() => toDelete && remove.mutate(toDelete.id, { onSuccess: () => setToDelete(null) })}
      >
        <p className="text-body-md text-on-surface-muted">
          Konto {toDelete?.displayName} ({toDelete?.email}) zniknie na zawsze. Konto z historią planów (uwagi albo wysłane wersje) można tylko zablokować.
        </p>
      </ConfirmDialog>
    </>
  )
}

function MessageRow({ children }: { children: string }) {
  return (
    <tr>
      <td colSpan={5} className="px-4 py-10 text-center text-body-md text-on-surface-muted">
        {children}
      </td>
    </tr>
  )
}
