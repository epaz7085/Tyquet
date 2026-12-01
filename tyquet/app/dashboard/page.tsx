
import { sql } from '@/utils/neon';
import Sidebar from '@/app/components/Sidebar';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {

  const [datos] = await sql`
    SELECT
      (SELECT COUNT(*) FROM inventario.equipos) AS equipos,
      (SELECT COUNT(*) FROM inventario.empleados) AS empleados,
      (SELECT COUNT(*) FROM soporte.vw_tickets_pendientes) AS pendientes,
      (SELECT COUNT(*) FROM soporte.tickets) AS tickets
  `;

  const tickets = await sql`
    SELECT id_ticket, titulo, estado
    FROM soporte.vw_tickets_pendientes
    ORDER BY id_ticket
  `;

  return (
    <div className="min-h-screen bg-white text-black">

      <Sidebar />

      <main className="p-8">

        <h1 className="text-3xl font-bold">
          Panel principal
        </h1>

        <p className="mt-2 text-gray-600">
          Sistema de inventario y soporte técnico
        </p>

        {/* Resumen general */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 my-8">

          <div className="border border-gray-300 rounded p-4">
            <p>Equipos registrados</p>
            <h2 className="text-2xl font-bold mt-2">
              {datos.equipos}
            </h2>
          </div>

          <div className="border border-gray-300 rounded p-4">
            <p>Empleados registrados</p>
            <h2 className="text-2xl font-bold mt-2">
              {datos.empleados}
            </h2>
          </div>

          <div className="border border-gray-300 rounded p-4">
            <p>Tickets pendientes</p>
            <h2 className="text-2xl font-bold mt-2">
              {datos.pendientes}
            </h2>
          </div>

          <div className="border border-gray-300 rounded p-4">
            <p>Total de tickets</p>
            <h2 className="text-2xl font-bold mt-2">
              {datos.tickets}
            </h2>
          </div>

        </div>

        {/* Tabla de tickets */}
        <h2 className="text-xl font-bold mb-4">
          Tickets pendientes
        </h2>

        <table className="w-full border-collapse text-left">

          <thead className="bg-gray-200">
            <tr>
              <th className="border border-gray-300 p-3">ID</th>
              <th className="border border-gray-300 p-3">Problema</th>
              <th className="border border-gray-300 p-3">Estado</th>
            </tr>
          </thead>

          <tbody>
            {tickets.map((ticket) => (
              <tr key={ticket.id_ticket}>
                <td className="border border-gray-300 p-3">
                  {ticket.id_ticket}
                </td>
                <td className="border border-gray-300 p-3">
                  {ticket.titulo}
                </td>
                <td className="border border-gray-300 p-3">
                  {ticket.estado}
                </td>
              </tr>
            ))}
          </tbody>

        </table>

      </main>
    </div>
  );
}
