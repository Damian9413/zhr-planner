import { useTheme } from '../theme/useTheme'
import { Button } from './Button'

export function ThemeToggle() {
  const { theme, toggle } = useTheme()
  const label = theme === 'dark' ? 'Włącz jasny motyw' : 'Włącz ciemny motyw'

  return (
    <Button variant="icon" aria-label={label} title={label} onClick={toggle}>
      <span className="material-symbols-outlined" aria-hidden="true">
        {theme === 'dark' ? 'light_mode' : 'dark_mode'}
      </span>
    </Button>
  )
}
