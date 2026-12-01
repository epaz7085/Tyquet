
import { sql } from '@/utils/neon';
import Sidebar from '@/app/components/Sidebar';
import { redirect, notFound } from 'next/navigation';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function DevolverEquipoPage({
  params
}: {
  params: Promise<{ id: string }>
}) {

  const { id } = await params;
  const idAsignacion = Number(id);

  if (!Number.isInteger(idAsignacion) || idAsignacion <= 0) {
    notFound();
  }

  const [asignacion] = await sql`
    SELECT
      a.id_asignacion,
      a.id_equipo,
      e.codigo_inventario,
      e.marca,
      e.modelo,
      em.nombre_empleado,
      em.apellido_empleado
    FROM inventario.asignaciones AS a
    INNER JOIN inventario.equipos AS e
      ON a.id_equipo = e.id_equipo
    INNER JOIN inventario.empleados AS em
      ON a.id_empleado = em.id_empleados
    WHERE a.id_asignacion = ${idAsignacion}
    AND a.fecha_devolucion IS NULL
  `;

  if (!asignacion) {
    notFound();
  }

  async function devolverEquipo() {
    'use server';

    const resultado = await sql`
      WITH devolucion AS (
        UPDATE inventario.asignaciones
        SET fecha_devolucion = CURRENT_DATE
        WHERE id_asignacion = ${idAsignacion}
        AND fecha_devolucion IS NULL
        RETURNING id_equipo
      ),
      equipo_actualizado AS (
        UPDATE inventario.equipos AS e
        SET estado_equipo = 'Disponible'
        FROM devolucion AS d
        WHERE e.id_equipo = d.id_equipo
        AND e.estado_equipo = 'Asignado'
        AND NOT EXISTS (
          SELECT 1
          FROM inventario.asignaciones AS a
          WHERE a.id_equipo = e.id_equipo
          AND a.id_asignacion <> ${idAsignacion}
          AND a.fecha_devolucion IS NULL
        )
        RETURNING e.id_equipo
      )
      SELECT id_equipo FROM devolucion
    `;

    if (resultado.length === 0) {
      throw new Error('La asignacion ya no esta activa');
    }

    redirect('/asignaciones');
  }

  return (
    <div className="min-h-screen bg-white text-black">

      <Sidebar />

      <main className="p-8">

        <h1 className="text-2xl font-bold mb-6">
          Devolver equipo
        </h1>

        <p className="mb-4">
          ¿Desea registrar la devolucion de este equipo?
        </p>

        <div className="space-y-2">

          <p>
            Codigo: {asignacion.codigo_inventario}
          </p>

          <p>
            Marca: {asignacion.marca}
          </p>

          <p>
            Modelo: {asignacion.modelo}
          </p>

          <p>
            Empleado: {asignacion.nombre_empleado}
            {' '}
            {asignacion.apellido_empleado}
          </p>

        </div>

        <form
          action={devolverEquipo}
          className="flex gap-4 mt-6"
        >

          <button
            type="submit"
            className="bg-blue-900 text-white px-5 py-2 rounded"
          >
            Confirmar devolucion
          </button>

          <Link
            href="/asignaciones"
            className="border px-5 py-2 rounded"
          >
            Cancelar
          </Link>

        </form>

      </main>
    </div>
  );
}
