import { supabase } from './supabaseClient'

/* ---------------- LOGIN ---------------- */
export async function login(email: string, password: string) {
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password
  })

  if (error) throw error
}

/* ---------------- LOGOUT ---------------- */
export async function logout() {
  await supabase.auth.signOut()
}

/* ---------------- CURRENT USER ---------------- */
export async function getUser() {
  const { data } = await supabase.auth.getUser()
  return data.user
}

/* ---------------- GET ROLE ---------------- */
export async function getRole(): Promise<'admin' | 'user'> {
  const user = await getUser()
  if (!user) return 'user'

  const { data } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  return data?.role ?? 'user'
}

/* ---------------- IS ADMIN ---------------- */
export async function isAdmin() {
  return (await getRole()) === 'admin'
}