import { login } from '@/utils/supabase/actions'

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error } = await searchParams

  return (
    <div className="flex min-h-screen items-center justify-center p-3">
      {/* Tarjeta ultra compacta solo para Login */}
      <div className="w-full max-w-[310px] space-y-3 rounded-xl bg-card p-4 shadow-lg border border-card-border">
        
        {/* Encabezado */}
        <div className="text-center">
          <h1 className="text-xl font-bold tracking-tight text-primary">
            Tyquet
          </h1>
          <p className="mt-0.5 text-[11px] text-muted">
            Ingresa a tu cuenta
          </p>
        </div>

        {/* Mensaje de Error */}
        {error && (
          <div className="rounded-lg bg-red-500/10 p-2 text-[11px] text-red-500 border border-red-500/20 text-center font-medium">
            {error}
          </div>
        )}

        {/* Formulario exclusivo para Login */}
        <form className="space-y-2.5">
          <div>
            <label className="block text-[11px] font-medium mb-0.5">
              Correo Electrónico
            </label>
            <input
              name="email"
              type="email"
              required
              placeholder="usuario@empresa.com"
              className="w-full rounded-lg bg-input-bg px-2.5 py-1.5 text-xs text-foreground border border-card-border focus:border-primary focus:outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium mb-0.5">
              Contraseña
            </label>
            <input
              name="password"
              type="password"
              required
              placeholder="••••••••"
              className="w-full rounded-lg bg-input-bg px-2.5 py-1.5 text-xs text-foreground border border-card-border focus:border-primary focus:outline-none transition-colors"
            />
          </div>

          {/* Único botón: Iniciar Sesión */}
          <div className="pt-1.5">
            <button
              formAction={login}
              className="w-full rounded-lg bg-primary text-white py-1.5 text-xs font-semibold hover:bg-primary-hover transition-colors shadow-sm cursor-pointer"
            >
              Iniciar Sesión
            </button>
          </div>
        </form>

      </div>
    </div>
  )
}