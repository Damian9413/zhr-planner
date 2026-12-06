import { useState } from 'react'
import { LoginPage } from './features/auth/pages/LoginPage'
import { PlansPage } from './features/workplans/pages/PlansPage'

export default function App() {
  const [token, setToken] = useState<string | null>(null)

  if (token) {
    return <PlansPage onLogout={() => setToken(null)} />
  }

  return <LoginPage onLogin={setToken} />
}
