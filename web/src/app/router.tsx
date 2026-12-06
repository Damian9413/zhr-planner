import { createBrowserRouter } from 'react-router'
import { ActivityFormPage } from '../features/activities/pages/ActivityFormPage'
import { LoginPage } from '../features/auth/pages/LoginPage'
import { PlanEditorPage } from '../features/workplans/pages/PlanEditorPage'
import { PlanFormPage } from '../features/workplans/pages/PlanFormPage'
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
          { path: 'plany/nowy', element: <PlanFormPage /> },
          { path: 'plany/:id', element: <PlanEditorPage /> },
          { path: 'plany/:id/edycja', element: <PlanFormPage /> },
          { path: 'plany/:id/zajecia/nowe', element: <ActivityFormPage /> },
          { path: 'plany/:id/zajecia/:activityId', element: <ActivityFormPage /> },
        ],
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
])
