import type { StaffColor } from '../../shared/api/types'

// full class names, so tailwind can find them in the code
export const staffDotClass: Record<StaffColor, string> = {
  Red: 'bg-staff-red',
  Orange: 'bg-staff-orange',
  Amber: 'bg-staff-amber',
  Green: 'bg-staff-green',
  Teal: 'bg-staff-teal',
  Blue: 'bg-staff-blue',
  Violet: 'bg-staff-violet',
  Pink: 'bg-staff-pink',
}

// the whole activity card takes the color of its responsible person
export const staffCardClass: Record<StaffColor, string> = {
  Red: 'border-staff-red bg-staff-red/15',
  Orange: 'border-staff-orange bg-staff-orange/15',
  Amber: 'border-staff-amber bg-staff-amber/15',
  Green: 'border-staff-green bg-staff-green/15',
  Teal: 'border-staff-teal bg-staff-teal/15',
  Blue: 'border-staff-blue bg-staff-blue/15',
  Violet: 'border-staff-violet bg-staff-violet/15',
  Pink: 'border-staff-pink bg-staff-pink/15',
}
