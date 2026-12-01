
import Link from 'next/link';

export default function Sidebar() {
  return (
    <nav className="bg-blue-900 text-white p-4 flex flex-wrap gap-6">
      <b>Tyquet</b>

      <Link href="/dashboard">Inicio</Link>
      <Link href="/equipos">Equipos</Link>
      <Link href="/equipos/nuevo">Registrar equipo</Link>
      <Link href="/empleados">Empleados</Link>
      <Link href="/empleados/nuevo">Registrar empleado</Link>
      <Link href="/asignaciones">Asignaciones</Link>
      <Link href="/tickets">Tickets</Link>
      <Link href="/tickets/nuevo">Registrar ticket</Link>
      <Link href="/historial">Historial</Link>
      <Link href="/historial/nuevo">Registrar intervencion</Link>

    </nav>
  );
}
