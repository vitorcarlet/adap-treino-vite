import { createBrowserRouter, Navigate } from 'react-router-dom'
import { MainLayout } from '@/components/layout/MainLayout'

// Lazy load pages for better code splitting
import { lazy } from 'react'

const LoginPage = lazy(() => import('@/routes/auth/Login'))
const AthletesPage = lazy(() => import('@/routes/dashboard/athletes/AthletesPage'))
const AthleteDetail = lazy(() => import('@/routes/dashboard/athletes/AthleteDetail'))
const TrainingsPage = lazy(() => import('@/routes/dashboard/trainings/TrainingsPage'))
const TrainingDetail = lazy(() => import('@/routes/dashboard/trainings/TrainingDetail'))
const AnalyticsPage = lazy(() => import('@/routes/dashboard/analytics/AnalyticsPage'))
const SettingsPage = lazy(() => import('@/routes/dashboard/settings/SettingsPage'))

// Protected Route component
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  // TODO: Implement auth check with better-auth
  const isAuthenticated = true // Placeholder

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return <>{children}</>
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Navigate to="/dashboard" replace />,
  },
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/dashboard',
    element: (
      <ProtectedRoute>
        <MainLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <TrainingsPage />,
      },
      {
        path: 'athletes',
        children: [
          {
            index: true,
            element: <AthletesPage />,
          },
          {
            path: ':id',
            element: <AthleteDetail />,
          },
          {
            path: ':id/edit',
            element: <div>Edit Athlete (TODO)</div>,
          },
          {
            path: ':id/goals',
            element: <div>Athlete Goals (TODO)</div>,
          },
          {
            path: 'new',
            element: <div>New Athlete (TODO)</div>,
          },
        ],
      },
      {
        path: 'trainings',
        children: [
          {
            index: true,
            element: <TrainingsPage />,
          },
          {
            path: ':id',
            element: <TrainingDetail />,
          },
          {
            path: ':id/active',
            element: <div>Active Training (TODO)</div>,
          },
          {
            path: ':id/edit',
            element: <div>Edit Training (TODO)</div>,
          },
        ],
      },
      {
        path: 'analytics',
        children: [
          {
            index: true,
            element: <AnalyticsPage />,
          },
          {
            path: 'compare',
            element: <div>Compare Athletes (TODO)</div>,
          },
        ],
      },
      {
        path: 'models',
        element: <div>Training Models (TODO)</div>,
      },
      {
        path: 'settings',
        element: <SettingsPage />,
      },
    ],
  },
  {
    path: '*',
    element: <div className="p-8 text-center">404 - Página não encontrada</div>,
  },
])
