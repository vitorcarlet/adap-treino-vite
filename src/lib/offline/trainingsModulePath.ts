/**
 * Rotas com dados offline (treinos + atletas / metas em cache).
 */
export function isTrainingsModulePath(pathname: string): boolean {
  if (pathname === '/dashboard' || pathname === '/dashboard/') return true
  return pathname.startsWith('/dashboard/trainings')
}

export function isAthletesModulePath(pathname: string): boolean {
  return pathname.startsWith('/dashboard/athletes')
}

/** Treinos ou atletas: não mostrar aviso de “sem dados offline” no banner global. */
export function isOfflinePwaDataModulePath(pathname: string): boolean {
  return isTrainingsModulePath(pathname) || isAthletesModulePath(pathname)
}
