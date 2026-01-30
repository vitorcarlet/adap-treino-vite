# 🚀 Estrutura do Projeto Vite (Frontend)

## 📂 Estrutura Criada

```
src/
├── main.tsx                    # Entry point + TanStack Query Provider
├── App.tsx                     # RouterProvider + Suspense
├── router.tsx                  # Configuração React Router v7
├── index.css                   # Estilos globais Tailwind
│
├── components/
│   ├── ui/                     # Componentes base (BASE UI + Tailwind)
│   │   ├── avatar.tsx
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   └── dialog.tsx
│   │
│   ├── athletes/               # Componentes específicos de atletas
│   │   └── AthleteCard.tsx
│   │
│   └── layout/                 # Componentes de layout
│       ├── MainLayout.tsx      # Layout principal com Outlet
│       └── BottomNav.tsx       # Navegação mobile-first
│
├── routes/                     # Páginas (React Router v7)
│   ├── auth/
│   │   └── Login.tsx
│   │
│   └── dashboard/
│       ├── athletes/
│       │   ├── AthletesPage.tsx      # Lista com TanStack Query
│       │   └── AthleteDetail.tsx
│       │
│       ├── trainings/
│       │   ├── TrainingsPage.tsx
│       │   └── TrainingDetail.tsx
│       │
│       ├── analytics/
│       │   └── AnalyticsPage.tsx
│       │
│       └── settings/
│           └── SettingsPage.tsx
│
├── hooks/                      # Custom hooks com TanStack Query
│   ├── useAthletes.ts          # CRUD de atletas
│   └── useTrainings.ts         # CRUD de treinos
│
└── lib/
    ├── api.ts                  # API client para backend Node.js
    └── utils.ts                # Utility functions (cn, etc.)
```

---

## ✅ O que foi feito

### 1. **Dependências Instaladas**
```bash
✅ react-router@7 + react-router-dom@7
✅ class-variance-authority + clsx + tailwind-merge
✅ date-fns + zustand + use-debounce
✅ @tanstack/react-virtual + jspdf + dexie
✅ sonner (toast notifications)
```

### 2. **Vite Config com PWA**
- ✅ Plugin PWA configurado com `registerType: 'prompt'`
- ✅ Manifest.json com ícones 192x192 e 512x512
- ✅ Workbox com estratégias de cache:
  - **CacheFirst**: Fontes, imagens
  - **NetworkFirst**: API de atletas/treinos
  - **StaleWhileRevalidate**: Outras APIs
- ✅ Proxy `/api` → `http://localhost:4000` (backend Node.js)
- ✅ Path alias `@/` → `./src`

### 3. **Componentes UI (BASE UI + Tailwind)**
- ✅ `Button` - Com variantes (default, destructive, outline, ghost)
- ✅ `Card` - Header, Content, Footer
- ✅ `Avatar` - Com fallback para iniciais
- ✅ `Dialog` - Modal usando BASE UI Dialog
- ✅ `AthleteCard` - Componente migrado do MUI
- ✅ `BottomNav` - Navegação mobile-first
- ✅ `MainLayout` - Layout com Outlet do React Router

### 4. **React Router v7**
- ✅ Configurado com lazy loading
- ✅ Rotas protegidas com `<ProtectedRoute>`
- ✅ Estrutura completa:
  - `/login`
  - `/dashboard` (MainLayout)
    - `/dashboard/athletes`
    - `/dashboard/athletes/:id`
    - `/dashboard/trainings`
    - `/dashboard/analytics`
    - `/dashboard/settings`

### 5. **TanStack Query**
- ✅ QueryClient configurado no `main.tsx`
- ✅ Hooks criados:
  - `useAthletes()` - Lista com filtros (search, gender)
  - `useAthlete(id)` - Atleta específico
  - `useCreateAthlete()` - Criar atleta
  - `useUpdateAthlete()` - Atualizar atleta
  - `useDeleteAthlete()` - Deletar atleta
  - `useTrainings()` - Lista de treinos
  - `useTraining(id)` - Treino específico

### 6. **API Client**
- ✅ `src/lib/api.ts` - Cliente HTTP centralizado
- ✅ Suporte a autenticação JWT (Bearer token)
- ✅ APIs criadas:
  - `athletesApi` - CRUD completo
  - `trainingsApi` - CRUD de treinos
  - `sportsApi` - Lista de esportes
  - `trainingModelsApi` - Modelos de treino
  - `goalsApi` - Metas de atletas
  - `authApi` - Login/logout (TODO: integrar better-auth)

### 7. **Páginas Implementadas**
- ✅ `AthletesPage` - Lista com busca e filtros (usando TanStack Query)
- ✅ `AthleteDetail` - Placeholder para detalhes
- ✅ `LoginPage` - Placeholder para autenticação
- ✅ Outras páginas com placeholders (TODO)

---

## 🔧 Próximos Passos

### Fase 1: Backend Node.js (a ser feito separadamente)
- [ ] Criar API REST com Fastify/Express
- [ ] Endpoints `/api/athletes`, `/api/trainings`, etc.
- [ ] Autenticação JWT
- [ ] Integração com Prisma + PostgreSQL

### Fase 2: Autenticação Frontend
- [ ] Integrar better-auth no frontend
- [ ] Implementar `ProtectedRoute` com verificação real
- [ ] Armazenar token JWT (localStorage ou cookie)
- [ ] Refresh token automático

### Fase 3: Offline (Dexie)
- [ ] Configurar Dexie para cache offline
- [ ] Sincronização com backend quando online
- [ ] Fila de requisições pendentes

### Fase 4: Páginas Restantes
- [ ] Formulário de criação/edição de atletas
- [ ] Detalhes de treino com cronômetro
- [ ] Analytics com Recharts
- [ ] Configurações (tema, notificações)

### Fase 5: PWA Final
- [ ] Testar service worker em produção
- [ ] Adicionar ícones PWA (192x192, 512x512)
- [ ] Prompt de instalação customizado
- [ ] Testar modo offline completo

---

## 🎨 Exemplo de Uso

### Buscar Atletas
```tsx
import { useAthletes } from '@/hooks/useAthletes'

function MyComponent() {
  const { data: athletes, isLoading } = useAthletes({ search: 'João' })
  
  if (isLoading) return <Loader2 className="animate-spin" />
  
  return (
    <div>
      {athletes?.map(athlete => (
        <AthleteCard key={athlete.id} {...athlete} />
      ))}
    </div>
  )
}
```

### Criar Atleta
```tsx
import { useCreateAthlete } from '@/hooks/useAthletes'
import { toast } from 'sonner'

function NewAthleteForm() {
  const { mutate, isPending } = useCreateAthlete()
  
  const handleSubmit = (data) => {
    mutate(data, {
      onSuccess: () => toast.success('Atleta criado!'),
      onError: (error) => toast.error(error.message),
    })
  }
  
  return <form onSubmit={handleSubmit}>...</form>
}
```

---

## 🌐 Variáveis de Ambiente

Crie `.env` na raiz:
```bash
VITE_API_URL=http://localhost:4000
```

---

## 🚀 Comandos

```bash
# Desenvolvimento
npm run dev

# Build produção
npm run build

# Preview build
npm run preview

# Lint
npm run lint
```

---

## 📱 PWA

- **Manifest**: `public/manifest.json` (já configurado)
- **Service Worker**: Gerado automaticamente pelo `vite-plugin-pwa`
- **Ícones**: Adicionar em `public/icons/`
  - `android-chrome-192x192.png`
  - `icon-512x512.png`

---

## 🎯 Diferenças vs Next.js

| Next.js | Vite |
|---------|------|
| `pages/` | `routes/` + React Router v7 |
| `getServerSideProps` | API fetch no backend Node.js |
| `useRouter()` | `useNavigate()` |
| `<Link>` from next/link | `<Link>` from react-router-dom |
| NextAuth | better-auth (client-side) |
| `@serwist/next` | `vite-plugin-pwa` |
| MUI | BASE UI + Tailwind |

---

**Status**: ✅ Setup base completo. Backend Node.js em desenvolvimento separado.
