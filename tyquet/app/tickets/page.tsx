
import { sql } from '@/utils/neon';
import Sidebar from '@/app/components/Sidebar';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function TicketsPage() {

  const tickets = await sql`
    SELECT
      id_ticket,
      titulo,
      empleado,
      codigo_inventario,
      tecnico,
      estado,
      prioridad
    FROM soporte.vw_tickets_detalle
    ORDER BY id_ticket
  `;

  return (
    <div className="min-h-screen bg-white text-black">

      <Sidebar />

      <main className="p-8">

        <h1 className="text-3xl font-bold">
          Tickets de soporte
        </h1>

        <p className="text-gray-600 mt-2 mb-6">
          Listado de tickets registrados
        </p>

        <p className="mb-4">
          Total de tickets: {tickets.length}
        </p>

        <table className="w-full border-collapse text-left">

          <thead className="bg-gray-200">
            <tr>
              <th className="border p-3">ID</th>
              <th className="border p-3">Titulo</th>
              <th className="border p-3">Empleado</th>
              <th className="border p-3">Equipo</th>
              <th className="border p-3">Tecnico</th>
              <th className="border p-3">Estado</th>
              <th className="border p-3">Prioridad</th>
              <th className="border p-3">Acciones</th>
            </tr>
          </thead>

          <tbody>

            {tickets.map((ticket) => (

              <tr key={ticket.id_ticket}>

                <td className="border p-3">{ticket.id_ticket}</td>
                <td className="border p-3">{ticket.titulo}</td>
                <td className="border p-3">{ticket.empleado}</td>
                <td className="border p-3">{ticket.codigo_inventario}</td>
                <td className="border p-3">{ticket.tecnico}</td>
                <td className="border p-3">{ticket.estado}</td>
                <td className="border p-3">{ticket.prioridad}</td>

                <td className="border p-3">

                  <Link
                    href={`/tickets/editar/${ticket.id_ticket}`}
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
