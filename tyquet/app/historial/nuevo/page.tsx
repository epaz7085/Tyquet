
import { sql } from '@/utils/neon';
import Sidebar from '@/app/components/Sidebar';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function NuevaIntervencionPage() {

  const tickets = await sql`
    SELECT id_ticket, titulo
    FROM soporte.tickets
    ORDER BY id_ticket
  `;

  const tecnicos = await sql`
    SELECT
      t.id_tecnico,
      e.nombre_empleado,
      e.apellido_empleado
    FROM soporte.tecnicos AS t
    INNER JOIN inventario.empleados AS e
      ON t.id_empleado = e.id_empleados
    ORDER BY t.id_tecnico
  `;

  async function registrarIntervencion(formData: FormData) {
    'use server';

    const ticket = Number(formData.get('ticket'));
    const tecnico = Number(formData.get('tecnico'));
    const diagnostico = String(formData.get('diagnostico') ?? '').trim();
    const accion = String(formData.get('accion') ?? '').trim();
    const costo = Number(formData.get('costo'));

    if (
      !Number.isInteger(ticket) || ticket <= 0 ||
      !Number.isInteger(tecnico) || tecnico <= 0 ||
      !diagnostico || !accion ||
      !Number.isFinite(costo) || costo < 0 ||
      costo > 99999999.99
    ) {
      throw new Error('Complete correctamente los datos');
    }

    await sql`
      INSERT INTO soporte.historial_soporte (
        id_ticket,
        id_tecnico,
        diagnostico,
        accion_realizada,
        costo_reparacion
      )
      VALUES (
        ${ticket},
        ${tecnico},
        ${diagnostico},
        ${accion},
        ${costo}
      )
    `;

    redirect('/historial');
  }

  return (
    <div className="min-h-screen bg-white text-black">

      <Sidebar />

      <main className="p-8">

        <h1 className="text-2xl font-bold mb-6">
          Registrar intervencion
        </h1>

        <form
          action={registrarIntervencion}
          className="max-w-lg space-y-4"
        >

          <div>
            <label>Ticket</label>

            <select
              name="ticket"
              required
              className="border p-2 w-full rounded"
            >
              {tickets.map((t) => (
                <option
                  key={t.id_ticket}
                  value={t.id_ticket}
                >
                  #{t.id_ticket} - {t.titulo}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label>Tecnico</label>

            <select
              name="tecnico"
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
            <label>Diagnostico</label>

            <textarea
              name="diagnostico"
              required
              rows={4}
              className="border p-2 w-full rounded"
            />
          </div>

          <div>
            <label>Accion realizada</label>

            <textarea
              name="accion"
              required
              rows={4}
              className="border p-2 w-full rounded"
            />
          </div>

          <div>
            <label>Costo de reparacion (L.)</label>

            <input
              name="costo"
              type="number"
              min="0"
              max="99999999.99"
              step="0.01"
              defaultValue="0"
              required
              className="border p-2 w-full rounded"
            />
          </div>

          <button
            type="submit"
            className="bg-blue-900 text-white px-5 py-2 rounded"
          >
            Guardar intervencion
          </button>

        </form>

      </main>
    </div>
  );
}
