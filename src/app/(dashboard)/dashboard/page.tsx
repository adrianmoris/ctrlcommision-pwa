import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Plus, TrendingUp, Users, FileText } from "lucide-react"

export default async function DashboardPage() {
  const session = await auth()
  
  // Obtener datos para el dashboard
  const [totalMovimientos, movimientosEsteMes, totalComerciales] = await Promise.all([
    db.movimiento.count(),
    db.movimiento.count({
      where: {
        date: {
          gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
        },
      },
    }),
    db.user.count({ where: { role: "COMERCIAL" } }),
  ])

  const isAdmin = session?.user.role === "ADMIN"

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <Link href="/dashboard/movimientos/nuevo">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Nuevo Movimiento
          </Button>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Movimientos</CardTitle>
            <FileText className="w-4 h-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalMovimientos}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Este Mes</CardTitle>
            <TrendingUp className="w-4 h-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{movimientosEsteMes}</div>
          </CardContent>
        </Card>

        {isAdmin && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Comerciales</CardTitle>
              <Users className="w-4 h-4 text-gray-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{totalComerciales}</div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Acciones Rápidas</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex gap-4">
            <Link href="/dashboard/movimientos">
              <Button variant="outline">Ver Movimientos</Button>
            </Link>
            <Link href="/dashboard/movimientos/nuevo">
              <Button variant="outline">Cargar Movimiento</Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Setup si no hay datos */}
      {totalMovimientos === 0 && (
        <Card className="mt-6 border-yellow-500 bg-yellow-50">
          <CardContent className="pt-6">
            <p className="text-yellow-800">
              No hay movimientos registrados. 
              {!isAdmin && " Contacta al administrador para configurar los datos."}
            </p>
            {isAdmin && (
              <p className="text-yellow-700 text-sm mt-2">
                Para migrar los datos, ejecuta: <code>npm run db:seed</code>
              </p>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}