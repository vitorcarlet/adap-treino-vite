/**
 * useAuth Hook
 * Provides authentication state and actions
 */

import { useSession, signOut, authClient } from '@/lib/auth'
import type { LoginRequest, User } from '@/types/api'

export function useAuth() {
  const { data: session, isPending, error } = useSession()

  const login = async (credentials: LoginRequest) => {
    // Use internal API endpoint /api/auth/login which returns { accessToken, user }
    const data = await authClient.signIn.email({
      email: credentials.email,
      password: credentials.password,
    },{
      onSuccess: (ctx)=>{
    const authToken = ctx.response.headers.get("set-auth-token") // get the token from the response headers
    // Store the token securely (e.g., in localStorage)
    if(authToken) localStorage.setItem("bearer_token", authToken);
  }
    })

    // authApi.login throws on non-OK responses, so if we reach here we have data
    return data
  }

  const logout = async () => {
    await signOut()
  }

  const user = session?.user as User | undefined

  return {
    user: session?.user,
    session,
    isLoading: isPending,
    isAuthenticated: !!session?.user,
    isAdmin: user?.role === 'admin',
    error,
    login,
    logout,
  }
}
