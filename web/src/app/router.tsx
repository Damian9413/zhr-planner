import { createBrowserRouter } from 'react-router'
import { LoginPage } from '../features/auth/pages/LoginPage'
import { PlansPage } from '../features/workplans/pages/PlansPage'
import { RequireAuth } from '../shared/auth/RequireAuth'
import { NotFoundPage } from './NotFoundPage'

export const router = createBrowserRouter([
  { path: '/logowanie', element: <LoginPage /> },
  {
    path: '/',
    element: <RequireAuth />,
    children: [{ index: true, element: <PlansPage /> }],
  },
  { path: '*', element: <NotFoundPage /> },
])
