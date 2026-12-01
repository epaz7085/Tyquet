
import { sql } from '@/utils/neon';
import Sidebar from '@/app/components/Sidebar';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function EquiposPage() {

  const equipos = await sql`
    SELECT
      e.id_equipo,
      e.codigo_inventario,
      c.nombre_categoria,
      e.marca,
      e.modelo,
      e.numero_serie,
      e.estado_equipo
    FROM inventario.equipos AS e
    INNER JOIN inventario.categoria_equipos AS c
      ON e.id_categoria_equipos = c.id_categoria
    ORDER BY e.id_equipo
  `;

  return (
    <div className="min-h-screen bg-white text-black">

      <Sidebar />

      <main className="p-8">

        <h1 className="text-3xl font-bold">
          Equipos
        </h1>

        <p className="text-gray-600 mt-2 mb-6">
          Listado de equipos registrados
        </p>

        <p className="mb-4">
          Total de equipos: {equipos.length}
        </p>

        <table className="w-full border-collapse text-left">

          <thead className="bg-gray-200">
            <tr>
              <th className="border p-3">ID</th>
              <th className="border p-3">Codigo</th>
              <th className="border p-3">Categoria</th>
              <th className="border p-3">Marca</th>
              <th className="border p-3">Modelo</th>
              <th className="border p-3">Serie</th>
              <th className="border p-3">Estado</th>
              <th className="border p-3">Acciones</th>
            </tr>
          </thead>

          <tbody>
            {equipos.map((equipo) => (
              <tr key={equipo.id_equipo}>

                <td className="border p-3">{equipo.id_equipo}</td>
                <td className="border p-3">{equipo.codigo_inventario}</td>
                <td className="border p-3">{equipo.nombre_categoria}</td>
                <td className="border p-3">{equipo.marca}</td>
                <td className="border p-3">{equipo.modelo}</td>
                <td className="border p-3">{equipo.numero_serie}</td>
                <td className="border p-3">{equipo.estado_equipo}</td>

                <td className="border p-3">
                  <div className="flex gap-2">

                    <Link
                      href={`/equipos/editar/${equipo.id_equipo}`}
                      className="bg-blue-900 text-white px-3 py-1 rounded"
                    >
                      Editar
                    </Link>

                    <Link
                      href={`/equipos/eliminar/${equipo.id_equipo}`}
                      className="bg-red-700 text-white px-3 py-1 rounded"
                    >
                      Eliminar
                    </Link>

                  </div>
                </td>

              </tr>
            ))}
          </tbody>

        </table>

      </main>
    </div>
  );
}
