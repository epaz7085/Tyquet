
import { sql } from '@/utils/neon';
import Sidebar from '@/app/components/Sidebar';
import { redirect, notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function EditarEquipoPage({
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

  async function actualizarEquipo(formData: FormData) {
    'use server';

    const marca = String(formData.get('marca') ?? '').trim();
    const modelo = String(formData.get('modelo') ?? '').trim();
    const estado = String(formData.get('estado') ?? '');

    const estados = [
      'Disponible',
      'Asignado',
      'En Reparacion',
      'Baja'
    ];

    if (!marca || !modelo || !estados.includes(estado)) {
      throw new Error('Datos incorrectos');
    }

    await sql`
      UPDATE inventario.equipos
      SET marca = ${marca},
          modelo = ${modelo},
          estado_equipo = ${estado}
      WHERE id_equipo = ${idEquipo}
    `;

    redirect('/equipos');
  }

  return (
    <div className="min-h-screen bg-white text-black">

      <Sidebar />

      <main className="p-8">

        <h1 className="text-2xl font-bold mb-4">
          Editar equipo
        </h1>

        <p className="mb-6">
          Codigo: {equipo.codigo_inventario}
        </p>

        <form action={actualizarEquipo}
          className="max-w-lg space-y-4">

          <div>
            <label>Marca</label>
            <input
              name="marca"
              defaultValue={equipo.marca}
              required
              className="border p-2 w-full rounded"
            />
          </div>

          <div>
            <label>Modelo</label>
            <input
              name="modelo"
              defaultValue={equipo.modelo}
              required
              className="border p-2 w-full rounded"
            />
          </div>

          <div>
            <label>Estado</label>
            <select
              name="estado"
              defaultValue={equipo.estado_equipo}
              className="border p-2 w-full rounded"
            >
              <option>Disponible</option>
              <option>Asignado</option>
              <option>En Reparacion</option>
              <option>Baja</option>
            </select>
          </div>

          <button
            type="submit"
            className="bg-blue-900 text-white px-5 py-2 rounded"
          >
            Guardar cambios
          </button>

        </form>
      </main>
    </div>
  );
}
