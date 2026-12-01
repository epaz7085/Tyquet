
import { sql } from '@/utils/neon';
import Sidebar from '@/app/components/Sidebar';
import { redirect, notFound } from 'next/navigation';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function EditarEmpleadoPage({
  params
}: {
  params: Promise<{ id: string }>
}) {

  const { id } = await params;
  const idEmpleado = Number(id);

  if (!Number.isInteger(idEmpleado) || idEmpleado <= 0) {
    notFound();
  }

  const [empleado] = await sql`
    SELECT *
    FROM inventario.empleados
    WHERE id_empleados = ${idEmpleado}
  `;

  if (!empleado) {
    notFound();
  }

  const departamentos = await sql`
    SELECT *
    FROM inventario.departamentos
    ORDER BY nombre_depto
  `;

  async function actualizarEmpleado(formData: FormData) {
    'use server';

    const nombre = String(formData.get('nombre') ?? '').trim();
    const apellido = String(formData.get('apellido') ?? '').trim();
    const correo = String(formData.get('correo') ?? '').trim();
    const telefono = String(formData.get('telefono') ?? '').trim();
    const cargo = String(formData.get('cargo') ?? '').trim();
    const departamento = Number(formData.get('departamento'));

    if (
      !nombre || !apellido || !correo || !cargo ||
      !Number.isInteger(departamento) || departamento <= 0 ||
      nombre.length > 100 || apellido.length > 100 ||
      correo.length > 100 || cargo.length > 100 ||
      telefono.length > 20
    ) {
      throw new Error('Datos incorrectos');
    }

    await sql`
      UPDATE inventario.empleados
      SET nombre_empleado = ${nombre},
          apellido_empleado = ${apellido},
          correo = ${correo},
          telefono = ${telefono || null},
          cargo = ${cargo},
          id_departamento = ${departamento}
      WHERE id_empleados = ${idEmpleado}
    `;

    redirect('/empleados');
  }

  return (
    <div className="min-h-screen bg-white text-black">

      <Sidebar />

      <main className="p-8">

        <h1 className="text-2xl font-bold mb-6">
          Editar empleado
        </h1>

        <form
          action={actualizarEmpleado}
          className="max-w-lg space-y-4"
        >

          <div>
            <label>Nombre</label>
            <input
              name="nombre"
              defaultValue={empleado.nombre_empleado}
              required
              maxLength={100}
              className="border p-2 w-full rounded"
            />
          </div>

          <div>
            <label>Apellido</label>
            <input
              name="apellido"
              defaultValue={empleado.apellido_empleado}
              required
              maxLength={100}
              className="border p-2 w-full rounded"
            />
          </div>

          <div>
            <label>Correo electronico</label>
            <input
              name="correo"
              type="email"
              defaultValue={empleado.correo}
              required
              maxLength={100}
              className="border p-2 w-full rounded"
            />
          </div>

          <div>
            <label>Telefono</label>
            <input
              name="telefono"
              defaultValue={empleado.telefono || ''}
              maxLength={20}
              className="border p-2 w-full rounded"
            />
          </div>

          <div>
            <label>Cargo</label>
            <input
              name="cargo"
              defaultValue={empleado.cargo}
              required
              maxLength={100}
              className="border p-2 w-full rounded"
            />
          </div>

          <div>
            <label>Departamento</label>

            <select
              name="departamento"
              defaultValue={empleado.id_departamento}
              required
              className="border p-2 w-full rounded"
            >

              {departamentos.map((d) => (
                <option
                  key={d.id_departamento}
                  value={d.id_departamento}
                >
                  {d.nombre_depto}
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
              href="/empleados"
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
