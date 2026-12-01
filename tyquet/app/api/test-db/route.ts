import { sql } from '@/utils/neon';

export async function GET() {
    try {
        const datos = await sql`
            SELECT current_database() AS base_datos
        `;

        return Response.json({
            conectado: true,
            datos
        });
    } catch {
        return Response.json({
            conectado: false,
            error: 'Error de conexion'
        }, { status: 500 });
    }
}