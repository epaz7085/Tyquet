
import { sql } from '@/utils/neon';
import Sidebar from '@/app/components/Sidebar';
import { redirect, notFound } from 'next/navigation';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function EditarTicketPage({
  params
}: {
  params: Promise<{ id: string }>
}) {

  const { id } = await params;
  const idTicket = Number(id);

  if (!Number.isInteger(idTicket) || idTicket <= 0) {
    notFound();
  }

  const [ticket] = await sql`
    SELECT * FROM soporte.tickets
    WHERE id_ticket = ${idTicket}
  `;

  if (!ticket) {
    notFound();
  }

  const estados = await sql`
    SELECT * FROM soporte.estados_ticket
    ORDER BY id_estado
  `;

  const prioridades = await sql`
    SELECT * FROM soporte.prioridades
    ORDER BY id_prioridad
  `;

  const tecnicos = await sql`
    SELECT
      t.id_tecnico,
      e.nombre_empleado,
      e.apellido_empleado
    FROM soporte.tecnicos AS t
    INNER JOIN inventario.empleados AS e
      ON t.id_empleado = e.id_empleados
  `;

  async function actualizarTicket(formData: FormData) {
    'use server';

    const estado = Number(formData.get('estado'));
    const prioridad = Number(formData.get('prioridad'));
    const tecnico = Number(formData.get('tecnico'));

    if (![estado, prioridad, tecnico].every(
      id => Number.isInteger(id) && id > 0
    )) {
      throw new Error('Datos incorrectos');
    }

    await sql`
      UPDATE soporte.tickets
      SET
        id_estado = ${estado},
        id_prioridad = ${prioridad},
        id_tecnico = ${tecnico},
        fecha_cierre = CASE
          WHEN (
            SELECT nombre_estado
            FROM soporte.estados_ticket
            WHERE id_estado = ${estado}
          ) IN ('Cerrado', 'Resuelto', 'Cancelado')
          THEN COALESCE(fecha_cierre, CURRENT_TIMESTAMP)
          ELSE NULL
        END
      WHERE id_ticket = ${idTicket}
    `;

    redirect('/tickets');
  }

  return (
    <div className="min-h-screen bg-white text-black">

      <Sidebar />

      <main className="p-8">

        <h1 className="text-2xl font-bold mb-4">
          Editar ticket
        </h1>

        <p className="mb-2">
          Ticket: #{ticket.id_ticket}
        </p>

        <p className="font-bold mb-2">
          {ticket.titulo}
        </p>

        <p className="text-gray-600 mb-6">
          {ticket.descripcion_problema}
        </p>

        <form action={actualizarTicket}
          className="max-w-lg space-y-4">

          <div>
            <label>Tecnico asignado</label>

            <select
              name="tecnico"
              defaultValue={ticket.id_tecnico}
              required
              className="border p-2 w-full rounded"
            >
              {tecnicos.map((t) => (
                <option
                  key={t.id_tecnico}
                  value={t.id_tecnico}
                >
                  {t.nombre_empleado} {t.apellido_empleado}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label>Prioridad</label>

            <select
              name="prioridad"
              defaultValue={ticket.id_prioridad}
              required
              className="border p-2 w-full rounded"
            >
              {prioridades.map((p) => (
                <option
                  key={p.id_prioridad}
                  value={p.id_prioridad}
                >
                  {p.nombre_prioridad}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label>Estado</label>

            <select
              name="estado"
              defaultValue={ticket.id_estado}
              required
              className="border p-2 w-full rounded"
            >
              {estados.map((e) => (
                <option
                  key={e.id_estado}
                  value={e.id_estado}
                >
                  {e.nombre_estado}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-4">

            <button
              type="submit"
              className="bg-blue-900 text-white px-5 py-2 rounded"
            >
              Guardar cambios
            </button>

            <Link
              href="/tickets"
              className="border px-5 py-2 rounded"
            >
              Cancelar
            </Link>

          </div>

        </form>

      </main>
    </div>
  );
}
