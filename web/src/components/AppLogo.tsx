type AppLogoProps = {
  variant?: 'full' | 'icon'
}

export function AppLogo({ variant = 'full' }: AppLogoProps) {
  if (variant === 'icon') {
    return <img src="/icon.svg" alt="ZHR Planner" className="size-8" />
  }

  return <img src="/logo.svg" alt="ZHR Planner" className="h-10 w-auto" />
}
