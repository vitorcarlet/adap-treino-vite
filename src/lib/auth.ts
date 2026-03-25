/**
 * Better Auth Client Configuration
 * Centralized authentication setup for the frontend
 */
import { bearer } from "better-auth/plugins";
import { createAuthClient } from 'better-auth/react'

export const authClient = createAuthClient({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3333',
  plugin: [bearer()],
  fetchOptions: {
        auth: {
           type:"Bearer",
           token: () => localStorage.getItem("bearer_token") || "" // get the token from localStorage
        }
    }
})

/**
 * Export auth actions for convenience
 */
export const {
  signIn,
  signOut,
  useSession,
} = authClient
