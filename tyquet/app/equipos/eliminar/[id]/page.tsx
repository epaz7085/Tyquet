
import { sql } from '@/utils/neon';
import Sidebar from '@/app/components/Sidebar';
import { redirect, notFound } from 'next/navigation';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function EliminarEquipoPage({
  params
}: {
  params: Promise<{ id: string }>
}) {

  const { id } = await params;
  const idEquipo = Number(id);

  if (!Number.isInteger(idEquipo) || idEquipo <= 0) {
    notFound();
  }

  const [equipo] = await sql`
    SELECT * FROM inventario.equipos
    WHERE id_equipo = ${idEquipo}
  `;

  if (!equipo) {
    notFound();
  }

  async function eliminarEquipo() {
    'use server';

    const resultado = await sql`
      DELETE FROM inventario.equipos
      WHERE id_equipo = ${idEquipo}
      AND NOT EXISTS (
        SELECT 1 FROM inventario.asignaciones
        WHERE id_equipo = ${idEquipo}
      )
      AND NOT EXISTS (
        SELECT 1 FROM soporte.tickets
        WHERE id_equipo = ${idEquipo}
      )
      RETURNING id_equipo
    `;

    if (resultado.length === 0) {
      throw new Error(
        'No se puede eliminar un equipo con asignaciones o tickets'
      );
    }

    redirect('/equipos');
  }

  return (
    <div className="min-h-screen bg-white text-black">

      <Sidebar />

      <main className="p-8">

        <h1 className="text-2xl font-bold mb-4">
          Eliminar equipo
        </h1>

        <p className="mb-4">
          ¿Desea eliminar el siguiente equipo?
        </p>

        <p>Codigo: {equipo.codigo_inventario}</p>
        <p>Marca: {equipo.marca}</p>
        <p>Modelo: {equipo.modelo}</p>

        <form action={eliminarEquipo}
          className="flex gap-4 mt-6">

          <button type="submit"
            className="bg-red-700 text-white px-4 py-2 rounded">
            Eliminar
          </button>

          <Link href="/equipos"
            className="border px-4 py-2 rounded">
            Cancelar
          </Link>

        </form>

      </main>
    </div>
  );
}
