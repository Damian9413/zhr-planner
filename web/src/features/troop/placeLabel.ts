import type { HufiecResponse, TroopResponse, UserRole } from '../../shared/api/types'

type Place = { role: UserRole; troopId: number | null; hufiecId: number | null }

// where an account works, in words for the settings and the users list
export function placeLabel(place: Place, troops: TroopResponse[], hufce: HufiecResponse[]) {
  if (place.troopId !== null) return troops.find((troop) => troop.id === place.troopId)?.shortName ?? `Drużyna #${place.troopId}`
  if (place.hufiecId !== null) return hufce.find((hufiec) => hufiec.id === place.hufiecId)?.name ?? `Hufiec #${place.hufiecId}`
  return place.role === 'KomendantChoragwi' ? 'Cała chorągiew' : 'Bez drużyny'
}
