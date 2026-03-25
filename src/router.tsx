import { createBrowserRouter, Navigate } from 'react-router-dom'
import { MainLayout } from '@/components/layout/MainLayout'
import { DashboardRouteError } from '@/components/routing/DashboardRouteError'
import ProtectedRoute from './ProtectedRoute'
export const router = createBrowserRouter([
  {
    path: '/',
    element: <Navigate to="/dashboard" replace />,
  },
  {
    path: '/login',
    lazy: () =>
      import('@/routes/auth/Login').then((module) => ({
        Component: module.default,
      })),
  },
  {
    path: '/dashboard',
    element: (
      <ProtectedRoute>
        <MainLayout />
      </ProtectedRoute>
    ),
    errorElement: <DashboardRouteError />,
    children: [
      {
        index: true,
        lazy: () =>
          import('@/routes/dashboard/trainings/TrainingsPage').then((module) => ({
            Component: module.default,
          })),
      },
      {
        path: 'athletes',
        children: [
          {
            index: true,
            lazy: () =>
              import('@/routes/dashboard/athletes/AthletesPage').then((module) => ({
                Component: module.default,
              })),
          },
          {
            path: ':id',
            lazy: () =>
              import('@/routes/dashboard/athletes/AthleteDetail').then((module) => ({
                Component: module.default,
              })),
          },
          {
            path: ':id/edit',
            lazy: () =>
              import('@/routes/dashboard/athletes/AthleteEdit').then((module) => ({
                Component: module.default,
              })),
          },
          {
            path: ':id/goals',
            lazy: () =>
              import('@/routes/dashboard/athletes/AthleteGoals').then((module) => ({
                Component: module.default,
              })),
          },
          {
            path: 'new',
            lazy: () =>
              import('@/routes/dashboard/athletes/AthleteNew').then((module) => ({
                Component: module.default,
              })),
          },
        ],
      },
      {
        path: 'trainings',
        children: [
          {
            index: true,
            lazy: () =>
              import('@/routes/dashboard/trainings/TrainingsPage').then((module) => ({
                Component: module.default,
              })),
          },
          {
            path: ':id',
            lazy: () =>
              import('@/routes/dashboard/trainings/TrainingDetail').then((module) => ({
                Component: module.default,
              })),
          },
          {
            path: ':id/active',
            lazy: () =>
              import('@/routes/dashboard/trainings/TrainingActive').then((module) => ({
                Component: module.default,
              })),
          },
          {
            path: ':id/edit',
            lazy: () =>
              import('@/routes/dashboard/trainings/TrainingEdit').then((module) => ({
                Component: module.default,
              })),
          },
          {
            path: 'new',
            lazy: () =>
              import('@/routes/dashboard/trainings/NewTraining').then((module) => ({
                Component: module.default,
              })),
          },
        ],
      },
      {
        path: 'analytics',
        children: [
          {
            index: true,
            lazy: () =>
              import('@/routes/dashboard/analytics/AnalyticsPage').then((module) => ({
                Component: module.default,
              })),
          },
          {
            path: 'compare',
            element: <div>Compare Athletes (TODO)</div>,
          },
        ],
      },
      {
        path: 'models',
        element: <Navigate to="/dashboard/settings/models" replace />,
      },
      {
        path: 'settings',
        lazy: () =>
          import('@/routes/dashboard/settings/SettingsPage').then((module) => ({
            Component: module.default,
          })),
      },
      {
        path: 'settings/models',
        lazy: () =>
          import('@/routes/dashboard/settings/TrainingModelsEditor').then((module) => ({
            Component: module.default,
          })),
      },
      {
        path: 'settings/models/new',
        lazy: () =>
          import('@/routes/dashboard/settings/TrainingModelsEditor').then((module) => ({
            Component: module.default,
          })),
      },
      {
        path: 'settings/models/:id',
        lazy: () =>
          import('@/routes/dashboard/settings/TrainingModelsEditor').then((module) => ({
            Component: module.default,
          })),
      },
      {
        path: 'settings/sports',
        lazy: () =>
          import('@/routes/dashboard/settings/ManageSportsPage').then((module) => ({
            Component: module.default,
          })),
      },
      {
        path: 'settings/athlete-groups',
        lazy: () =>
          import('@/routes/dashboard/settings/ManageAthleteGroupsPage').then((module) => ({
            Component: module.default,
          })),
      },
      {
        path: 'settings/reports',
        lazy: () =>
          import('@/routes/dashboard/settings/AdminReportsPage').then((module) => ({
            Component: module.default,
          })),
      },
    ],
  },
  {
    path: '*',
    element: <div className="p-8 text-center">404 - Página não encontrada</div>,
  },
])
