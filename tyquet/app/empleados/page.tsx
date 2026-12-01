
import { sql } from '@/utils/neon';
import Sidebar from '@/app/components/Sidebar';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function EmpleadosPage() {

  const empleados = await sql`
    SELECT
      e.id_empleados,
      e.nombre_empleado,
      e.apellido_empleado,
      e.correo,
      e.telefono,
      e.cargo,
      d.nombre_depto
    FROM inventario.empleados AS e
    INNER JOIN inventario.departamentos AS d
      ON e.id_departamento = d.id_departamento
    ORDER BY e.id_empleados
  `;

  return (
    <div className="min-h-screen bg-white text-black">

      <Sidebar />

      <main className="p-8">

        <h1 className="text-3xl font-bold">
          Empleados
        </h1>

        <p className="text-gray-600 mt-2 mb-6">
          Listado de empleados registrados
        </p>

        <p className="mb-4">
          Total de empleados: {empleados.length}
        </p>

        <table className="w-full border-collapse text-left">

          <thead className="bg-gray-200">
            <tr>
              <th className="border p-3">ID</th>
              <th className="border p-3">Nombre</th>
              <th className="border p-3">Apellido</th>
              <th className="border p-3">Correo</th>
              <th className="border p-3">Telefono</th>
              <th className="border p-3">Cargo</th>
              <th className="border p-3">Departamento</th>
              <th className="border p-3">Acciones</th>
            </tr>
          </thead>

          <tbody>

            {empleados.map((empleado) => (

              <tr key={empleado.id_empleados}>

                <td className="border p-3">
                  {empleado.id_empleados}
                </td>

                <td className="border p-3">
                  {empleado.nombre_empleado}
                </td>

                <td className="border p-3">
                  {empleado.apellido_empleado}
                </td>

                <td className="border p-3">
                  {empleado.correo}
                </td>

                <td className="border p-3">
                  {empleado.telefono || 'Sin telefono'}
                </td>

                <td className="border p-3">
                  {empleado.cargo}
                </td>

                <td className="border p-3">
                  {empleado.nombre_depto}
                </td>

                <td className="border p-3">

                  <Link
                    href={`/empleados/editar/${empleado.id_empleados}`}
                    className="bg-blue-900 text-white px-3 py-1 rounded"
                  >
                    Editar
                  </Link>

                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </main>
    </div>
  );
}
