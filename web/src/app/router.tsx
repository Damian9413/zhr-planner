import { createBrowserRouter } from 'react-router'
import { SettingsPage } from '../features/account/pages/SettingsPage'
import { LoginPage } from '../features/auth/pages/LoginPage'
import { RegisterPage } from '../features/auth/pages/RegisterPage'
import { GoalsTab } from '../features/goals/pages/GoalsTab'
import { MaterialsTab } from '../features/materials/MaterialsTab'
import { PatrolsTab } from '../features/patrols/pages/PatrolsTab'
import { StaffTab } from '../features/staff/pages/StaffTab'
import { TroopsPage } from '../features/troop/pages/TroopsPage'
import { UsersPage } from '../features/users/pages/UsersPage'
import { VersionPage } from '../features/versions/pages/VersionPage'
import { VersionsTab } from '../features/versions/pages/VersionsTab'
import { PlanLayout } from '../features/workplans/pages/PlanLayout'
import { PlansPage } from '../features/workplans/pages/PlansPage'
import { ScheduleTab } from '../features/workplans/pages/ScheduleTab'
import { SummaryTab } from '../features/workplans/pages/SummaryTab'
import { RequireAccountManager } from '../shared/auth/RequireAccountManager'
import { RequireAuth } from '../shared/auth/RequireAuth'
import { AppShell } from './AppShell'
import { NotFoundPage } from './NotFoundPage'

export const router = createBrowserRouter([
  { path: '/logowanie', element: <LoginPage /> },
  { path: '/rejestracja', element: <RegisterPage /> },
  {
    path: '/',
    element: <RequireAuth />,
    children: [
      {
        element: <AppShell />,
        children: [
          { index: true, element: <PlansPage /> },
          { path: 'ustawienia', element: <SettingsPage /> },
          {
            element: <RequireAccountManager />,
            children: [
              { path: 'druzyny', element: <TroopsPage /> },
              { path: 'uzytkownicy', element: <UsersPage /> },
            ],
          },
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
              { path: 'wersje', element: <VersionsTab /> },
              { path: 'wersje/:version', element: <VersionPage /> },
            ],
          },
        ],
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
])
