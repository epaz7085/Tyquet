
import { sql } from '@/utils/neon';
import Sidebar from '@/app/components/Sidebar';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function NuevoEquipoPage() {

  const categorias = await sql`
    SELECT id_categoria, nombre_categoria
    FROM inventario.categoria_equipos
    ORDER BY nombre_categoria
  `;

  async function registrarEquipo(formData: FormData) {
    'use server';

    const codigo = String(formData.get('codigo') ?? '').trim();
    const categoria = Number(formData.get('categoria'));
    const marca = String(formData.get('marca') ?? '').trim();
    const modelo = String(formData.get('modelo') ?? '').trim();
    const serie = String(formData.get('serie') ?? '').trim();
    const fecha = String(formData.get('fecha') ?? '');

    if (!codigo || !marca || !modelo || !serie || !fecha ||
        !Number.isInteger(categoria) || categoria <= 0) {
      throw new Error('Complete los datos correctamente');
    }

    await sql`
      INSERT INTO inventario.equipos (
        codigo_inventario,
        id_categoria_equipos,
        marca,
        modelo,
        numero_serie,
        fecha_adquisicion,
        estado_equipo
      )
      VALUES (
        ${codigo},
        ${categoria},
        ${marca},
        ${modelo},
        ${serie},
        ${fecha},
        'Disponible'
      )
    `;

    redirect('/equipos');
  }

  return (
    <div className="min-h-screen bg-white text-black">

      <Sidebar />

      <main className="p-8">

        <h1 className="text-2xl font-bold mb-6">
          Registrar equipo
        </h1>

        <form action={registrarEquipo}
          className="max-w-lg space-y-4">

          <div>
            <label>Codigo de inventario</label>
            <input name="codigo" required
              className="border p-2 w-full rounded" />
          </div>

          <div>
            <label>Categoria</label>
            <select name="categoria" required
              className="border p-2 w-full rounded">

              {categorias.map((categoria) => (
                <option
                  key={categoria.id_categoria}
                  value={categoria.id_categoria}>
                  {categoria.nombre_categoria}
                </option>
              ))}

            </select>
          </div>

          <div>
            <label>Marca</label>
            <input name="marca" required
              className="border p-2 w-full rounded" />
          </div>

          <div>
            <label>Modelo</label>
            <input name="modelo" required
              className="border p-2 w-full rounded" />
          </div>

          <div>
            <label>Numero de serie</label>
            <input name="serie" required
              className="border p-2 w-full rounded" />
          </div>

          <div>
            <label>Fecha de adquisicion</label>
            <input name="fecha" type="date" required
              className="border p-2 w-full rounded" />
          </div>

          <button type="submit"
            className="bg-blue-900 text-white px-5 py-2 rounded">
            Guardar equipo
          </button>

        </form>
      </main>
    </div>
  );
}
