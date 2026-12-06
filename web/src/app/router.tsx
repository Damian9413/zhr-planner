import { createBrowserRouter } from 'react-router'
import { ActivityFormPage } from '../features/activities/pages/ActivityFormPage'
import { LoginPage } from '../features/auth/pages/LoginPage'
import { CoverageTab } from '../features/coverage/CoverageTab'
import { GoalFormPage } from '../features/goals/pages/GoalFormPage'
import { GoalsTab } from '../features/goals/pages/GoalsTab'
import { PatrolFormPage } from '../features/patrols/pages/PatrolFormPage'
import { PatrolsTab } from '../features/patrols/pages/PatrolsTab'
import { PlanFormPage } from '../features/workplans/pages/PlanFormPage'
import { PlanLayout } from '../features/workplans/pages/PlanLayout'
import { PlansPage } from '../features/workplans/pages/PlansPage'
import { ScheduleTab } from '../features/workplans/pages/ScheduleTab'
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
          {
            path: 'plany/:id',
            element: <PlanLayout />,
            children: [
              { index: true, element: <ScheduleTab /> },
              { path: 'cele', element: <GoalsTab /> },
              { path: 'pokrycie', element: <CoverageTab /> },
              { path: 'zastepy', element: <PatrolsTab /> },
            ],
          },
          { path: 'plany/:id/edycja', element: <PlanFormPage /> },
          { path: 'plany/:id/zajecia/nowe', element: <ActivityFormPage /> },
          { path: 'plany/:id/zajecia/:activityId', element: <ActivityFormPage /> },
          { path: 'plany/:id/cele/nowy', element: <GoalFormPage /> },
          { path: 'plany/:id/cele/:goalId', element: <GoalFormPage /> },
          { path: 'plany/:id/zastepy/nowy', element: <PatrolFormPage /> },
          { path: 'plany/:id/zastepy/:patrolId', element: <PatrolFormPage /> },
        ],
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
])
