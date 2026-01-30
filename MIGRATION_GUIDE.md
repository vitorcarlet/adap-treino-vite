# 📦 Guia de Migração: Next.js + MUI → Vite + Tailwind + shadcn/ui

## 🎯 Objetivo
Migrar o **Adap Treino** de Next.js para Vite com foco em PWA, substituindo Material-UI por Tailwind CSS + shadcn/ui para reduzir bundle size em ~60%. é um app totalmente mobile

---

## 📊 Mapeamento de Dependências

### ✅ Já Instaladas (package.json atual)
```json
{
  "@base-ui/react": "^1.1.0",
  "@tailwindcss/vite": "^4.1.18",
  "@tanstack/react-query": "^5.90.20",
  "better-auth": "^1.4.17",
  "lucide-react": "^0.563.0",
  "recharts": "^3.7.0",
  "tailwindcss": "^4.1.18",
  "vite-plugin-pwa": "^1.2.0"
}
```

### 🔴 Dependências a Remover (Next.js/MUI)
```bash
# Remover após migração
npm uninstall next @mui/material @mui/icons-material @emotion/react @emotion/styled
npm uninstall @mui/material-nextjs next-auth @serwist/next
```

### 🟢 Dependências a Adicionar
```bash
# Roteamento
npm install react-router@7 react-router-dom@7

# UI Components (shadcn/ui - instalar sob demanda)
npm install @radix-ui/react-dialog @radix-ui/react-dropdown-menu
npm install @radix-ui/react-popover @radix-ui/react-select
npm install @radix-ui/react-avatar @radix-ui/react-tabs
npm install class-variance-authority clsx tailwind-merge

# Notificações (já usa sonner ✅)
# npm install sonner (já instalado)

# Utils
npm install date-fns zustand
npm install use-debounce

# Auth (migrar de NextAuth para better-auth - já instalado ✅)
# npm install better-auth (já instalado)

# PWA (já instalado ✅)
# npm install vite-plugin-pwa (já instalado)

# Virtual Scrolling
npm install @tanstack/react-virtual

# PDF Export
npm install jspdf

# Offline Storage
npm install dexie
```

---

## 🎨 Mapeamento de Componentes: MUI → shadcn/ui

### Layout Components

| MUI | shadcn/ui + Tailwind | Notas |
|-----|---------------------|-------|
| `<Container>` | `<div className="container mx-auto px-4">` | Container responsivo |
| `<Box>` | `<div className="...">` | Substituir por divs com Tailwind |
| `<Stack>` | `<div className="flex flex-col gap-2">` | Flexbox vertical |
| `<Stack direction="row">` | `<div className="flex gap-2">` | Flexbox horizontal |
| `<Grid>` | `<div className="grid grid-cols-2 gap-4">` | CSS Grid |

### Typography

| MUI | shadcn/ui + Tailwind | Notas |
|-----|---------------------|-------|
| `<Typography variant="h1">` | `<h1 className="text-4xl font-bold">` | Heading 1 |
| `<Typography variant="h6">` | `<h3 className="text-lg font-semibold">` | Heading 6 |
| `<Typography variant="body1">` | `<p className="text-base">` | Body text |
| `<Typography variant="caption">` | `<span className="text-xs text-muted-foreground">` | Caption |

### Cards & Surfaces

| MUI | shadcn/ui + Tailwind | Notas |
|-----|---------------------|-------|
| `<Card>` | `shadcn/ui Card` | `npx shadcn@latest add card` |
| `<CardActionArea>` | `<Card className="cursor-pointer hover:bg-accent">` | Card clicável |
| `<Paper>` | `<div className="bg-card rounded-lg border">` | Surface elevada |
| `<Avatar>` | `shadcn/ui Avatar` | `npx shadcn@latest add avatar` |

### Buttons & Actions

| MUI | shadcn/ui + Tailwind | Notas |
|-----|---------------------|-------|
| `<Button variant="contained">` | `shadcn/ui Button` | `npx shadcn@latest add button` |
| `<Fab>` | `<Button className="fixed bottom-4 right-4 rounded-full">` | Floating Action Button |
| `<IconButton>` | `<Button variant="ghost" size="icon">` | Icon button |

### Forms & Inputs

| MUI | shadcn/ui + Tailwind | Notas |
|-----|---------------------|-------|
| `<TextField>` | `shadcn/ui Input` | `npx shadcn@latest add input` |
| `<Select>` | `shadcn/ui Select` | `npx shadcn@latest add select` |
| `<Checkbox>` | `shadcn/ui Checkbox` | `npx shadcn@latest add checkbox` |
| `<Switch>` | `shadcn/ui Switch` | `npx shadcn@latest add switch` |

### Overlays & Modals

| MUI | shadcn/ui + Tailwind | Notas |
|-----|---------------------|-------|
| `<Dialog>` | `shadcn/ui Dialog` | `npx shadcn@latest add dialog` |
| `<Drawer>` | `shadcn/ui Sheet` | `npx shadcn@latest add sheet` |
| `<Popover>` | `shadcn/ui Popover` | `npx shadcn@latest add popover` |
| `<Snackbar>` | `sonner` (já usa ✅) | Notificações toast |

### Navigation

| MUI | shadcn/ui + Tailwind | Notas |
|-----|---------------------|-------|
| `<Tabs>` | `shadcn/ui Tabs` | `npx shadcn@latest add tabs` |
| `<BottomNavigation>` | Custom Tailwind | Ver exemplo abaixo |

### Loading & Progress

| MUI | shadcn/ui + Tailwind | Notas |
|-----|---------------------|-------|
| `<CircularProgress>` | `lucide-react Loader2` | `<Loader2 className="animate-spin" />` |
| `<LinearProgress>` | `shadcn/ui Progress` | `npx shadcn@latest add progress` |

### Icons

| MUI | Lucide React | Notas |
|-----|-------------|-------|
| `@mui/icons-material` | `lucide-react` | Já instalado ✅ |
| `<AddIcon />` | `<Plus />` | Import: `import { Plus } from 'lucide-react'` |
| `<DeleteIcon />` | `<Trash2 />` | Import: `import { Trash2 } from 'lucide-react'` |
| `<EditIcon />` | `<Pencil />` | Import: `import { Pencil } from 'lucide-react'` |

---

## 📁 Estrutura de Pastas: Next.js → Vite

### Antes (Next.js)
```
app/
  layout.tsx          → providers, metadata
  (auth)/login/
  dashboard/
    athletes/
      [id]/page.tsx
  api/
    athletes/route.ts
```

### Depois (Vite)
```
src/
  main.tsx            → root + providers
  App.tsx             → router setup
  routes/             → React Router v7
    auth/
      Login.tsx
    dashboard/
      athletes/
        AthletesPage.tsx
        AthleteDetail.tsx
  components/
    ui/               → shadcn/ui components
    layout/           → MainLayout, BottomNav
    athletes/         → AthleteCard, AthleteList
  lib/
    api.ts            → fetch client (axios/fetch)
    auth.ts           → better-auth setup
    queryClient.ts    → TanStack Query
  hooks/              → custom hooks
```

---

## 🔧 Exemplos de Migração

### 1. AthleteCard (MUI → shadcn/ui)

#### Antes (MUI)
```tsx
import { Avatar, Card, CardActionArea, Stack, Typography } from '@mui/material'

export function AthleteCard({ name, photo, age, sports, onClick }) {
  return (
    <Card sx={{ borderRadius: 3, backgroundColor: 'rgba(255, 200, 180, 0.3)' }}>
      <CardActionArea onClick={onClick} sx={{ p: 2.5 }}>
        <Stack alignItems="center" spacing={1.5}>
          <Avatar src={photo} sx={{ width: 80, height: 80 }}>
            {!photo && name.charAt(0).toUpperCase()}
          </Avatar>
          <Typography variant="h6" fontWeight="600">
            {name}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {age} anos
          </Typography>
        </Stack>
      </CardActionArea>
    </Card>
  )
}
```

#### Depois (Tailwind + shadcn/ui)
```tsx
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Card, CardContent } from '@/components/ui/card'

export function AthleteCard({ name, photo, age, sports, onClick }) {
  return (
    <Card 
      className="rounded-xl bg-orange-100/30 border-border cursor-pointer hover:bg-orange-100/50 transition-colors"
      onClick={onClick}
    >
      <CardContent className="p-6">
        <div className="flex flex-col items-center gap-3">
          <Avatar className="w-20 h-20 border-3 border-background shadow-md">
            <AvatarImage src={photo} alt={name} />
            <AvatarFallback>{name.charAt(0).toUpperCase()}</AvatarFallback>
          </Avatar>
          
          <h3 className="text-lg font-semibold text-center">{name}</h3>
          
          {sports.length > 0 && (
            <div className="flex flex-wrap gap-1 justify-center">
              {sports.map((sport, i) => (
                <span key={i} className="text-xs text-muted-foreground">
                  {sport}{i < sports.length - 1 && ', '}
                </span>
              ))}
            </div>
          )}
          
          {age && (
            <p className="text-sm text-muted-foreground font-medium">
              {age} anos
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
```

### 2. Bottom Navigation (Custom Tailwind)

```tsx
import { Home, Users, BarChart, Settings } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { cn } from '@/lib/utils'

const navItems = [
  { path: '/dashboard', icon: Home, label: 'Início' },
  { path: '/dashboard/athletes', icon: Users, label: 'Atletas' },
  { path: '/dashboard/analytics', icon: BarChart, label: 'Analytics' },
  { path: '/dashboard/settings', icon: Settings, label: 'Config' },
]

export function BottomNav() {
  const location = useLocation()
  
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border pb-safe">
      <div className="grid grid-cols-4 h-16">
        {navItems.map(({ path, icon: Icon, label }) => {
          const isActive = location.pathname === path
          
          return (
            <Link
              key={path}
              to={path}
              className={cn(
                "flex flex-col items-center justify-center gap-1 transition-colors",
                isActive 
                  ? "text-primary" 
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon size={24} />
              <span className="text-xs">{label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
```

### 3. Router Setup (React Router v7)

```tsx
// src/App.tsx
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { MainLayout } from '@/components/layout/MainLayout'
import { AthletesPage } from '@/routes/dashboard/athletes/AthletesPage'
import { AthleteDetail } from '@/routes/dashboard/athletes/AthleteDetail'
import { LoginPage } from '@/routes/auth/Login'
import { ProtectedRoute } from '@/components/auth/ProtectedRoute'

const router = createBrowserRouter([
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
      { index: true, element: <div>Dashboard Home</div> },
      { path: 'athletes', element: <AthletesPage /> },
      { path: 'athletes/:id', element: <AthleteDetail /> },
      { path: 'trainings', element: <div>Trainings</div> },
    ],
  },
])

export function App() {
  return <RouterProvider router={router} />
}
```

### 4. Providers Setup (main.tsx)

```tsx
// src/main.tsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { App } from './App'
import './index.css'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutos
      retry: 1,
    },
  },
})

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </React.StrictMode>
)
```

### 5. Auth Migration (NextAuth → better-auth)

#### Antes (NextAuth)
```tsx
import { auth } from '@/lib/auth'
import { SessionProvider } from 'next-auth/react'

const session = await auth()
<SessionProvider session={session}>
```

#### Depois (better-auth)
```tsx
// src/lib/auth.ts
import { createAuthClient } from 'better-auth/react'

export const authClient = createAuthClient({
  baseURL: import.meta.env.VITE_API_URL,
})

// src/hooks/useAuth.ts
export function useAuth() {
  const { data: session, isPending } = authClient.useSession()
  
  return {
    user: session?.user,
    isLoading: isPending,
    isAuthenticated: !!session?.user,
  }
}
```

---

## 🚀 Passos de Migração

### Fase 1: Setup Base
1. ✅ Instalar dependências Vite/React Router/shadcn
2. ✅ Configurar `vite.config.ts` com PWA plugin
3. ✅ Criar estrutura `src/routes/`
4. ✅ Mover `manifest.json` para `public/`

### Fase 2: UI Components
5. Instalar componentes shadcn/ui necessários:
   ```bash
   npx shadcn@latest add card avatar button dialog sheet input select
   ```
6. Migrar componentes um por um (AthleteCard, AthleteList, etc.)
7. Criar `BottomNav` customizado

### Fase 3: Rotas & API
8. Configurar React Router com rotas do dashboard
9. Migrar hooks de TanStack Query
10. Criar API client (`src/lib/api.ts`)

### Fase 4: Auth & PWA
11. Configurar better-auth
12. Implementar ProtectedRoute
13. Configurar service worker (vite-plugin-pwa)

---

## 📱 Configuração PWA (vite.config.ts)

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['icons/*.png'],
      manifest: {
        name: 'Adap Treino',
        short_name: 'APT',
        theme_color: '#FFFFFF',
        background_color: '#FFFFFF',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        icons: [
          {
            src: '/icons/android-chrome-192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'maskable'
          },
          {
            src: '/icons/icon-512x512.png',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      },
      workbox: {
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-cache',
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365 // 1 ano
              }
            }
          },
          {
            urlPattern: /\.(?:png|jpg|jpeg|svg|gif|webp)$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'images-cache',
              expiration: {
                maxEntries: 50,
                maxAgeSeconds: 60 * 60 * 24 * 30 // 30 dias
              }
            }
          },
          {
            urlPattern: /\/api\/athletes/,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'api-athletes-cache',
              networkTimeoutSeconds: 10,
              expiration: {
                maxEntries: 50,
                maxAgeSeconds: 60 * 5 // 5 minutos
              }
            }
          }
        ]
      }
    })
  ]
})
```

---

## 🎨 shadcn/ui Components a Instalar

```bash
# Essenciais
npx shadcn@latest add card
npx shadcn@latest add avatar
npx shadcn@latest add button
npx shadcn@latest add input
npx shadcn@latest add select
npx shadcn@latest add dialog
npx shadcn@latest add sheet
npx shadcn@latest add tabs

# Opcionais (conforme necessidade)
npx shadcn@latest add dropdown-menu
npx shadcn@latest add popover
npx shadcn@latest add checkbox
npx shadcn@latest add switch
npx shadcn@latest add progress
npx shadcn@latest add skeleton
npx shadcn@latest add table
```

---

## ✅ Checklist de Migração

- [ ] Instalar dependências (React Router, shadcn, Radix UI)
- [ ] Configurar `vite.config.ts` com PWA
- [ ] Criar estrutura `src/routes/`
- [ ] Instalar componentes shadcn/ui base
- [ ] Migrar `layout.tsx` → `main.tsx` + providers
- [ ] Migrar componentes de atletas (Card, List, Form)
- [ ] Configurar React Router v7
- [ ] Migrar auth (NextAuth → better-auth)
- [ ] Configurar TanStack Query
- [ ] Criar API client para backend Node.js
- [ ] Implementar BottomNav customizado
- [ ] Testar PWA (manifest, service worker, cache)
- [ ] Migrar páginas de treinos
- [ ] Migrar analytics (Recharts já instalado ✅)
- [ ] Testar modo offline

---

## 📚 Recursos

- [shadcn/ui Docs](https://ui.shadcn.com)
- [Radix UI Primitives](https://www.radix-ui.com)
- [React Router v7](https://reactrouter.com)
- [Vite PWA Plugin](https://vite-pwa-org.netlify.app)
- [TanStack Query](https://tanstack.com/query)
- [better-auth](https://www.better-auth.com)
- [Lucide Icons](https://lucide.dev)

---

**Pronto para começar?** Sugiro começar pela instalação de dependências e setup do Vite PWA.
