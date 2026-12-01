
import { sql } from '@/utils/neon';
import Sidebar from '@/app/components/Sidebar';
import { redirect } from 'next/navigation';
import Link from 'next/link';


export const dynamic = 'force-dynamic';

export default async function AsignacionesPage() {

  const empleados = await sql`
    SELECT id_empleados, nombre_empleado, apellido_empleado
    FROM inventario.empleados
    ORDER BY nombre_empleado
  `;

  const equipos = await sql`
    SELECT id_equipo, codigo_inventario, marca, modelo
    FROM inventario.equipos AS e
    WHERE estado_equipo = 'Disponible'
    AND NOT EXISTS (
      SELECT 1
      FROM inventario.asignaciones AS a
      WHERE a.id_equipo = e.id_equipo
      AND a.fecha_devolucion IS NULL
    )
    ORDER BY codigo_inventario
  `;

  const asignaciones = await sql`
    SELECT
      a.id_asignacion,
      e.codigo_inventario,
      e.marca,
      e.modelo,
      em.nombre_empleado,
      em.apellido_empleado,
      TO_CHAR(a.fecha_asignacion, 'DD/MM/YYYY') AS fecha_asignacion,
      TO_CHAR(a.fecha_devolucion, 'DD/MM/YYYY') AS fecha_devolucion,
      a.observaciones
    FROM inventario.asignaciones AS a
    INNER JOIN inventario.equipos AS e
      ON a.id_equipo = e.id_equipo
    INNER JOIN inventario.empleados AS em
      ON a.id_empleado = em.id_empleados
    ORDER BY a.id_asignacion DESC
  `;

  async function registrarAsignacion(formData: FormData) {
    'use server';

    const empleado = Number(formData.get('empleado'));
    const equipo = Number(formData.get('equipo'));
    const observaciones = String(
      formData.get('observaciones') ?? ''
    ).trim();

    if (
      !Number.isInteger(empleado) || empleado <= 0 ||
      !Number.isInteger(equipo) || equipo <= 0 ||
      observaciones.length > 200
    ) {
      throw new Error('Datos incorrectos');
    }

    const resultado = await sql`
      WITH equipo_actualizado AS (
        UPDATE inventario.equipos AS e
        SET estado_equipo = 'Asignado'
        WHERE e.id_equipo = ${equipo}
        AND e.estado_equipo = 'Disponible'
        AND NOT EXISTS (
          SELECT 1
          FROM inventario.asignaciones AS a
          WHERE a.id_equipo = e.id_equipo
          AND a.fecha_devolucion IS NULL
        )
        RETURNING id_equipo
      )
      INSERT INTO inventario.asignaciones (
        id_equipo,
        id_empleado,
        fecha_asignacion,
        observaciones
      )
      SELECT
        id_equipo,
        ${empleado},
        CURRENT_DATE,
        ${observaciones || null}
      FROM equipo_actualizado
      RETURNING id_asignacion
    `;

    if (resultado.length === 0) {
      throw new Error('El equipo ya no esta disponible');
    }

    redirect('/asignaciones');
  }

  return (
    <div className="min-h-screen bg-white text-black">

      <Sidebar />

      <main className="p-8">

        <h1 className="text-3xl font-bold">
          Asignaciones
        </h1>

        <p className="text-gray-600 mt-2 mb-6">
          Asignacion de equipos a empleados
        </p>

        <form
          action={registrarAsignacion}
          className="max-w-lg space-y-4 border p-5 rounded mb-8"
        >

          <h2 className="text-xl font-bold">
            Nueva asignacion
          </h2>

          <div>
            <label>Empleado</label>

            <select
              name="empleado"
              required
              className="border p-2 w-full rounded"
            >
              <option value="">Seleccione un empleado</option>

              {empleados.map((e) => (
                <option
                  key={e.id_empleados}
                  value={e.id_empleados}
                >
                  {e.nombre_empleado} {e.apellido_empleado}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label>Equipo disponible</label>

            <select
              name="equipo"
              required
              className="border p-2 w-full rounded"
            >
              <option value="">Seleccione un equipo</option>

              {equipos.map((e) => (
                <option
                  key={e.id_equipo}
                  value={e.id_equipo}
                >
                  {e.codigo_inventario} - {e.marca} {e.modelo}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label>Observaciones</label>

            <textarea
              name="observaciones"
              rows={3}
              maxLength={200}
              className="border p-2 w-full rounded"
            />
          </div>

          <button
            type="submit"
            disabled={equipos.length === 0}
            className="bg-blue-900 text-white px-5 py-2 rounded disabled:opacity-50"
          >
            Asignar equipo
          </button>

        </form>

        <h2 className="text-xl font-bold mb-4">
          Historial de asignaciones
        </h2>

        <p className="mb-4">
          Total de asignaciones: {asignaciones.length}
        </p>

        <table className="w-full border-collapse text-left">

          <thead className="bg-gray-200">
            <tr>
              <th className="border p-3">ID</th>
              <th className="border p-3">Equipo</th>
              <th className="border p-3">Empleado</th>
              <th className="border p-3">Fecha asignacion</th>
              <th className="border p-3">Fecha devolucion</th>
              <th className="border p-3">Observaciones</th>
              <th className="border p-3">Estado</th>
              <th className="border p-3">Acciones</th>
            </tr>
          </thead>

          <tbody>

            {asignaciones.map((a) => (

              <tr key={a.id_asignacion}>

                <td className="border p-3">
                  {a.id_asignacion}
                </td>

                <td className="border p-3">
                  {a.codigo_inventario} - {a.marca} {a.modelo}
                </td>

                <td className="border p-3">
                  {a.nombre_empleado} {a.apellido_empleado}
                </td>

                <td className="border p-3">
                  {a.fecha_asignacion}
                </td>

                <td className="border p-3">
                  {a.fecha_devolucion || 'Pendiente'}
                </td>

                <td className="border p-3">
                  {a.observaciones || 'Sin observaciones'}
                </td>

                <td className="border p-3">
                    {a.fecha_devolucion ? 'Devuelto' : 'Activo'}
                    </td>

                    <td className="border p-3">

                    {!a.fecha_devolucion ? (

                        <Link
                        href={`/asignaciones/devolver/${a.id_asignacion}`}
                        className="bg-blue-900 text-white px-3 py-1 rounded"
                        >
                        Devolver
                        </Link>

                    ) : (

                        <span className="text-gray-500">
                        Finalizado
                        </span>

                    )}

                    </td>

              </tr>

            ))}

          </tbody>

        </table>

      </main>
    </div>
  );
}
