import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import { placeForRole } from '../../../shared/access/accountAccess'
import { ApiError } from '../../../shared/api/apiClient'
import { applyFieldErrors, formErrorText } from '../../../shared/api/formErrors'
import type { HufiecResponse, TroopResponse, UserResponse } from '../../../shared/api/types'
import { userRoleLabel } from '../../../shared/format/labels'
import { Input, Select } from '../../../shared/ui/Input'
import { PanelFormFooter, SidePanel } from '../../../shared/ui/SidePanel'
import { useSaveUser } from '../api'
import { emptyUser, formToUserRequest, userSchema, userToForm, type UserFormValues } from '../schema'

const fields: (keyof UserFormValues)[] = ['email', 'password', 'displayName', 'role', 'troopId', 'hufiecId']
const formId = 'user-form'

type UserPanelProps = {
  user?: UserResponse
  isSelf: boolean
  troops: TroopResponse[]
  hufce: HufiecResponse[]
  onClose: () => void
}

export function UserPanel({ user, isSelf, troops, hufce, onClose }: UserPanelProps) {
  const isNew = user === undefined
  const form = useForm<UserFormValues>({
    resolver: zodResolver(userSchema(isNew)),
    defaultValues: user ? userToForm(user) : emptyUser(hufce.length === 1 ? hufce[0]?.id : undefined),
  })
  const save = useSaveUser(user?.id)
  const errors = form.formState.errors
  const place = placeForRole(useWatch({ control: form.control, name: 'role' }))

  async function onSubmit(values: UserFormValues) {
    try {
      await save.mutateAsync({ ...formToUserRequest(values), email: values.email.trim(), password: values.password })
      onClose()
    } catch (error) {
      // a taken email is the only 409 with a field, the rest goes above the form
      if (isNew && error instanceof ApiError && error.status === 409) form.setError('email', { message: 'Konto z tym adresem już istnieje.' })
      else applyFieldErrors(error, form.setError, fields)
    }
  }

  const topError = isNew && save.error instanceof ApiError && save.error.status === 409 ? '' : formErrorText(save.error)

  return (
    <SidePanel
      eyebrow="Użytkownicy"
      title={isNew ? 'Nowe konto' : 'Edycja konta'}
      subtitle={user?.email}
      footer={<PanelFormFooter formId={formId} submitLabel={isNew ? 'Załóż konto' : 'Zapisz zmiany'} pending={form.formState.isSubmitting} onCancel={onClose} />}
      onClose={onClose}
    >
      <form id={formId} onSubmit={form.handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
        {topError && <p className="text-body-md text-status-changes">{topError}</p>}
        {isNew && <Input id="email" type="email" label="Adres e-mail" autoComplete="off" error={errors.email?.message} {...form.register('email')} />}
        <Input id="displayName" label="Imię i nazwisko" autoComplete="off" error={errors.displayName?.message} {...form.register('displayName')} />
        {isNew && (
          <Input
            id="password"
            type="password"
            label="Hasło startowe"
            autoComplete="new-password"
            hint="Co najmniej 8 znaków. Przekaż je tej osobie, a ona zmieni je w ustawieniach."
            error={errors.password?.message}
            {...form.register('password')}
          />
        )}

        {isSelf && user ? (
          <div className="flex flex-col gap-1.5">
            <span className="text-label-lg text-on-surface">Rola</span>
            <p className="text-body-md text-on-surface">{userRoleLabel[user.role]}</p>
            <span className="text-label-sm text-on-surface-muted">Swojej roli nie zmienisz, poproś o to kogoś z komendy.</span>
          </div>
        ) : (
          <Select id="role" label="Rola" error={errors.role?.message} {...form.register('role')}>
            {Object.entries(userRoleLabel).map(([role, label]) => (
              <option key={role} value={role}>
                {label}
              </option>
            ))}
          </Select>
        )}

        {place === 'troop' && (
          <Select id="troopId" label="Drużyna" hint="Bez drużyny konto nie widzi żadnych planów." error={errors.troopId?.message} {...form.register('troopId')}>
            <option value="">Bez drużyny</option>
            {troops.map((troop) => (
              <option key={troop.id} value={troop.id}>
                {troop.shortName}
              </option>
            ))}
          </Select>
        )}
        {place === 'hufiec' && (
          <Select id="hufiecId" label="Hufiec" error={errors.hufiecId?.message} {...form.register('hufiecId')}>
            <option value="">Wybierz hufiec</option>
            {hufce.map((hufiec) => (
              <option key={hufiec.id} value={hufiec.id}>
                {hufiec.name}
              </option>
            ))}
          </Select>
        )}
        {place === 'none' && <p className="text-body-md text-on-surface-muted">Komendant chorągwi widzi wszystkie plany, bez przydziału.</p>}

        {!isNew && (
          <p className="rounded-md border border-line bg-surface-subtle px-3.5 py-2.5 text-label-sm text-on-surface-muted">
            Nowa rola albo drużyna zadziała, gdy ta osoba zaloguje się ponownie.
          </p>
        )}
      </form>
    </SidePanel>
  )
}
