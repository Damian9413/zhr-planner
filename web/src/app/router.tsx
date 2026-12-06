import { createBrowserRouter } from 'react-router'
import { LoginPage } from '../features/auth/pages/LoginPage'
import { GoalsTab } from '../features/goals/pages/GoalsTab'
import { MaterialsTab } from '../features/materials/MaterialsTab'
import { PatrolsTab } from '../features/patrols/pages/PatrolsTab'
import { StaffTab } from '../features/staff/pages/StaffTab'
import { PlanLayout } from '../features/workplans/pages/PlanLayout'
import { PlansPage } from '../features/workplans/pages/PlansPage'
import { ScheduleTab } from '../features/workplans/pages/ScheduleTab'
import { SummaryTab } from '../features/workplans/pages/SummaryTab'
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
          {
            path: 'plany/:id',
            element: <PlanLayout />,
            children: [
              { index: true, element: <SummaryTab /> },
              { path: 'harmonogram', element: <ScheduleTab /> },
              { path: 'cele', element: <GoalsTab /> },
              { path: 'zastepy', element: <PatrolsTab /> },
              { path: 'kadra', element: <StaffTab /> },
              { path: 'notatki', element: <MaterialsTab /> },
            ],
          },
        ],
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
])
