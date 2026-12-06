import { RouterProvider } from 'react-router'
import { router } from './app/router'
import { AuthProvider } from './shared/auth/AuthProvider'

export default function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  )
}
