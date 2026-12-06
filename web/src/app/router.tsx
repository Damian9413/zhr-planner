import { createBrowserRouter } from 'react-router'
import { LoginPage } from '../features/auth/pages/LoginPage'
import { PlanEditorPage } from '../features/workplans/pages/PlanEditorPage'
import { PlansPage } from '../features/workplans/pages/PlansPage'
import { RequireAuth } from '../shared/auth/RequireAuth'
import { AppShell } from './AppShell'
import { NotFoundPage } from './NotFoundPage'

export const router = createBrowserRouter([
  { path: '/logowanie', element: <LoginPage /> },
  {
    path: '/',
    element: <RequireAuth />,
    children: [
      {
        element: <AppShell />,
        children: [
          { index: true, element: <PlansPage /> },
          { path: 'plany/:id', element: <PlanEditorPage /> },
        ],
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
])
