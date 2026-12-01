
import { sql } from '@/utils/neon';
import Sidebar from '@/app/components/Sidebar';

export const dynamic = 'force-dynamic';

export default async function HistorialPage() {

  const historial = await sql`
    SELECT
      h.id_historial,
      t.titulo,
      e.nombre_empleado || ' ' || e.apellido_empleado AS tecnico,
      TO_CHAR(h.fecha_intervencion, 'DD/MM/YYYY') AS fecha,
      h.diagnostico,
      h.accion_realizada,
      h.costo_reparacion
    FROM soporte.historial_soporte AS h
    INNER JOIN soporte.tickets AS t
      ON h.id_ticket = t.id_ticket
    INNER JOIN soporte.tecnicos AS tc
      ON h.id_tecnico = tc.id_tecnico
    INNER JOIN inventario.empleados AS e
      ON tc.id_empleado = e.id_empleados
    ORDER BY h.id_historial
  `;

  return (
    <div className="min-h-screen bg-white text-black">

      <Sidebar />

      <main className="p-8">

        <h1 className="text-3xl font-bold">
          Historial de soporte
        </h1>

        <p className="text-gray-600 mt-2 mb-6">
          Registro de intervenciones y reparaciones
        </p>

        <p className="mb-4">
          Total de intervenciones: {historial.length}
        </p>

        <div className="overflow-x-auto">

          <table className="w-full border-collapse text-left">

            <thead className="bg-gray-200">
              <tr>
                <th className="border p-3">ID</th>
                <th className="border p-3">Ticket</th>
                <th className="border p-3">Tecnico</th>
                <th className="border p-3">Fecha</th>
                <th className="border p-3">Diagnostico</th>
                <th className="border p-3">Accion realizada</th>
                <th className="border p-3">Costo</th>
              </tr>
            </thead>

            <tbody>
              {historial.map((registro) => (
                <tr key={registro.id_historial}>
                  <td className="border p-3">{registro.id_historial}</td>
                  <td className="border p-3">{registro.titulo}</td>
                  <td className="border p-3">{registro.tecnico}</td>
                  <td className="border p-3">{registro.fecha}</td>
                  <td className="border p-3">{registro.diagnostico}</td>
                  <td className="border p-3">{registro.accion_realizada}</td>
                  <td className="border p-3">
                    L. {Number(registro.costo_reparacion).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>

          </table>

        </div>

      </main>
    </div>
  );
}
