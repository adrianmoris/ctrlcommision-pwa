import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { Plus, Pencil, Trash2 } from "lucide-react"
import { format } from "date-fns"
import { es } from "date-fns/locale"

export default async function MovimientosPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; comercial?: string; desde?: string; hasta?: string }>
}) {
  const params = await searchParams
  const session = await auth()
  const page = parseInt(params.page || "1")
  const perPage = 20

  const where: any = {}

  // Filtrar por comercial si no es admin
  if (session?.user.role !== "ADMIN") {
    where.comercialId = session?.user.id
  }

  // Filtros adicionales
  if (params.desde) {
    where.date = { ...where.date, gte: new Date(params.desde) }
  }
  if (params.hasta) {
    where.date = { ...where.date, lte: new Date(params.hasta) }
  }

  const [movimientos, total] = await Promise.all([
    db.movimiento.findMany({
      where,
      include: {
        empresa: true,
        hospital: true,
        cirujano: true,
        product: true,
        comercial: true,
      },
      orderBy: { date: "desc" },
      skip: (page - 1) * perPage,
      take: perPage,
    }),
    db.movimiento.count({ where }),
  ])

  const totalPages = Math.ceil(total / perPage)

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Movimientos</h1>
        <Link href="/dashboard/movimientos/nuevo">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Nuevo
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="pt-4">
          <form className="flex gap-4 flex-wrap">
            <input
              type="date"
              name="desde"
              defaultValue={params.desde}
              className="border rounded px-3 py-2"
              placeholder="Desde"
            />
            <input
              type="date"
              name="hasta"
              defaultValue={params.hasta}
              className="border rounded px-3 py-2"
              placeholder="Hasta"
            />
            <Button type="submit" variant="secondary">Filtrar</Button>
          </form>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">Fecha</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">Empresa</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">Hospital</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">Cirujano</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">Producto</th>
                  <th className="px-4 py-3 text-right text-sm font-medium">Precio</th>
                  <th className="px-4 py-3 text-center text-sm font-medium">Fact.</th>
                  <th className="px-4 py-3 text-right text-sm font-medium">Comisión</th>
                  <th className="px-4 py-3 text-center text-sm font-medium">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {movimientos.map((m) => (
                  <tr key={m.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm">
                      {format(m.date, "dd/MM/yyyy", { locale: es })}
                    </td>
                    <td className="px-4 py-3 text-sm">{m.empresa?.nombre || "-"}</td>
                    <td className="px-4 py-3 text-sm">{m.hospital?.nombre || "-"}</td>
                    <td className="px-4 py-3 text-sm">{m.cirujano?.nombre || "-"}</td>
                    <td className="px-4 py-3 text-sm">{m.product?.nombre || "-"}</td>
                    <td className="px-4 py-3 text-sm text-right">
                      €{m.price.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <Badge variant={m.facturado ? "default" : "secondary"}>
                        {m.facturado ? "Sí" : "No"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-sm text-right font-medium">
                      €{m.commisionReal.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex justify-center gap-2">
                        <Link href={`/dashboard/movimientos/${m.id}`}>
                          <Button variant="ghost" size="sm">
                            <Pencil className="w-4 h-4" />
                          </Button>
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
                {movimientos.length === 0 && (
                  <tr>
                    <td colSpan={9} className="px-4 py-8 text-center text-gray-500">
                      No hay movimientos registrados
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Pagination */}
      <div className="flex justify-center gap-2 mt-4">
        {page > 1 && (
          <Link href={`/dashboard/movimientos?page=${page - 1}`}>
            <Button variant="outline">Anterior</Button>
          </Link>
        )}
        <span className="px-4 py-2">
          Página {page} de {totalPages}
        </span>
        {page < totalPages && (
          <Link href={`/dashboard/movimientos?page=${page + 1}`}>
            <Button variant="outline">Siguiente</Button>
          </Link>
        )}
      </div>
    </div>
  )
}