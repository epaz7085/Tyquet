'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'

// 1. Función para Iniciar Sesión (Login)
export async function login(formData: FormData) {
  const supabase = await createClient()

  // Extraer los datos enviando desde el formulario
  const email = formData.get('email') as string
  const password = formData.get('password') as string

  // Autenticar con Supabase
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    return redirect('/login?error=Credenciales incorrectas')
  }

  // Refrescar el estado de las rutas y redirigir al panel principal
  revalidatePath('/', 'layout')
  redirect('/dashboard')
}

// 2. Función para Registrarse (Signup)
export async function signup(formData: FormData) {
  const supabase = await createClient()

  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const fullName = formData.get('fullName') as string
  const role = formData.get('role') as string || 'employee' // Por defecto empleado

  // Crear usuario en Supabase Auth
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        role: role, // Guarda esto en la metadata para el Trigger de SQL
      },
    },
  })

  if (error) {
    return redirect('/login?error=No se pudo crear la cuenta')
  }

  revalidatePath('/', 'layout')
  redirect('/dashboard')
}