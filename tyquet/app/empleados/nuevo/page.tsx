
import { sql } from '@/utils/neon';
import Sidebar from '@/app/components/Sidebar';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function NuevoEmpleadoPage() {

  const departamentos = await sql`
    SELECT id_departamento, nombre_depto
    FROM inventario.departamentos
    ORDER BY nombre_depto
  `;

  async function registrarEmpleado(formData: FormData) {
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
      throw new Error('Complete correctamente los datos');
    }

    await sql`
      INSERT INTO inventario.empleados (
        nombre_empleado,
        apellido_empleado,
        correo,
        telefono,
        cargo,
        id_departamento
      )
      VALUES (
        ${nombre},
        ${apellido},
        ${correo},
        ${telefono || null},
        ${cargo},
        ${departamento}
      )
    `;

    redirect('/empleados');
  }

  return (
    <div className="min-h-screen bg-white text-black">

      <Sidebar />

      <main className="p-8">

        <h1 className="text-2xl font-bold mb-6">
          Registrar empleado
        </h1>

        <form
          action={registrarEmpleado}
          className="max-w-lg space-y-4"
        >

          <div>
            <label>Nombre</label>

            <input
              name="nombre"
              required
              maxLength={100}
              className="border p-2 w-full rounded"
            />
          </div>

          <div>
            <label>Apellido</label>

            <input
              name="apellido"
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
              required
              maxLength={100}
              className="border p-2 w-full rounded"
            />
          </div>

          <div>
            <label>Telefono</label>

            <input
              name="telefono"
              type="tel"
              maxLength={20}
              className="border p-2 w-full rounded"
            />
          </div>

          <div>
            <label>Cargo</label>

            <input
              name="cargo"
              required
              maxLength={100}
              className="border p-2 w-full rounded"
            />
          </div>

          <div>
            <label>Departamento</label>

            <select
              name="departamento"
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

          <button
            type="submit"
            className="bg-blue-900 text-white px-5 py-2 rounded"
          >
            Guardar empleado
          </button>

        </form>

      </main>
    </div>
  );
}
