
import { sql } from '@/utils/neon';
import Sidebar from '@/app/components/Sidebar';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function NuevoTicketPage() {

  const empleados = await sql`
    SELECT id_empleados, nombre_empleado, apellido_empleado
    FROM inventario.empleados
    ORDER BY nombre_empleado
  `;

  const equipos = await sql`
    SELECT id_equipo, codigo_inventario, marca, modelo
    FROM inventario.equipos
    WHERE estado_equipo <> 'Baja'
    ORDER BY codigo_inventario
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

  const prioridades = await sql`
    SELECT * FROM soporte.prioridades
    ORDER BY id_prioridad
  `;

  async function registrarTicket(formData: FormData) {
    'use server';

    const empleado = Number(formData.get('empleado'));
    const equipo = Number(formData.get('equipo'));
    const tecnico = Number(formData.get('tecnico'));
    const prioridad = Number(formData.get('prioridad'));
    const titulo = String(formData.get('titulo') ?? '').trim();
    const descripcion = String(formData.get('descripcion') ?? '').trim();

    if (!titulo || titulo.length > 150 || !descripcion ||
        ![empleado, equipo, tecnico, prioridad].every(
          id => Number.isInteger(id) && id > 0
        )) {
      throw new Error('Complete correctamente los datos');
    }

    await sql`
      INSERT INTO soporte.tickets (
        id_empleado,
        id_equipo,
        id_tecnico,
        id_estado,
        id_prioridad,
        titulo,
        descripcion_problema
      )
      VALUES (
        ${empleado},
        ${equipo},
        ${tecnico},
        (SELECT id_estado FROM soporte.estados_ticket
         WHERE nombre_estado = 'Abierto'),
        ${prioridad},
        ${titulo},
        ${descripcion}
      )
    `;

    redirect('/tickets');
  }

  return (
    <div className="min-h-screen bg-white text-black">

      <Sidebar />

      <main className="p-8">

        <h1 className="text-2xl font-bold mb-6">
          Registrar ticket
        </h1>

        <form action={registrarTicket}
          className="max-w-lg space-y-4">

          <div>
            <label>Empleado</label>
            <select name="empleado" required
              className="border p-2 w-full rounded">

              {empleados.map((e) => (
                <option key={e.id_empleados}
                  value={e.id_empleados}>
                  {e.nombre_empleado} {e.apellido_empleado}
                </option>
              ))}

            </select>
          </div>

          <div>
            <label>Equipo</label>
            <select name="equipo" required
              className="border p-2 w-full rounded">

              {equipos.map((e) => (
                <option key={e.id_equipo}
                  value={e.id_equipo}>
                  {e.codigo_inventario} - {e.marca} {e.modelo}
                </option>
              ))}

            </select>
          </div>

          <div>
            <label>Tecnico</label>
            <select name="tecnico" required
              className="border p-2 w-full rounded">

              {tecnicos.map((t) => (
                <option key={t.id_tecnico}
                  value={t.id_tecnico}>
                  {t.nombre_empleado} {t.apellido_empleado}
                </option>
              ))}

            </select>
          </div>

          <div>
            <label>Prioridad</label>
            <select name="prioridad" required
              className="border p-2 w-full rounded">

              {prioridades.map((p) => (
                <option key={p.id_prioridad}
                  value={p.id_prioridad}>
                  {p.nombre_prioridad}
                </option>
              ))}

            </select>
          </div>

          <div>
            <label>Titulo del problema</label>
            <input name="titulo" required maxLength={150}
              className="border p-2 w-full rounded" />
          </div>

          <div>
            <label>Descripcion del problema</label>
            <textarea name="descripcion" required rows={4}
              className="border p-2 w-full rounded" />
          </div>

          <button type="submit"
            className="bg-blue-900 text-white px-5 py-2 rounded">
            Registrar ticket
          </button>

        </form>
      </main>
    </div>
  );
}
