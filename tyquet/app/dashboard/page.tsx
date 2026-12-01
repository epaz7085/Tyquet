import { createClient } from '@/utils/supabase/server';
import { redirect } from 'next/navigation';

export default async function DashboardPage() {
  const supabase = await createClient();

  // Validamos si hay sesión iniciada
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Si no está autenticado, lo mandamos al login
  if (!user) {
    redirect('/login');
  }

  return (
    <div className="min-h-screen bg-slate-50 font-['Nunito'] p-8">
      <h1 className="text-3xl font-extrabold text-slate-800">Dashboard</h1>
      <p className="text-slate-500 mt-2">
        Bienvenido, {user.email}
      </p>
    </div>
  );
}