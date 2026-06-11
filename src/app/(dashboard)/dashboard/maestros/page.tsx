import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { db } from "@/lib/db"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Plus, Building2, Users, Package, Briefcase } from "lucide-react"

export default async function MaestrosPage() {
  const session = await auth()
  
  if (!session || String(session.user.role) !== "ADMIN") {
    redirect("/dashboard")
  }

  const [empresas, hospitales, cirujanos, proveedores, productos, divisiones, afacturar, hera] = await Promise.all([
    db.empresa.count(),
    db.hospital.count(),
    db.cirujano.count(),
    db.proveedor.count(),
    db.product.count(),
    db.division.count(),
    db.aFacturar.count(),
    db.hera.count(),
  ])

  const secciones = [
    { titulo: "Empresas", icono: Building2, count: empresas, href: "/dashboard/maestros/empresas" },
    { titulo: "Hospitales", icono: Building2, count: hospitales, href: "/dashboard/maestros/hospitales" },
    { titulo: "Cirujanos", icono: Users, count: cirujanos, href: "/dashboard/maestros/cirujanos" },
    { titulo: "Proveedores", icono: Briefcase, count: proveedores, href: "/dashboard/maestros/proveedores" },
    { titulo: "Productos", icono: Package, count: productos, href: "/dashboard/maestros/productos" },
    { titulo: "Divisiones", icono: Building2, count: divisiones, href: "/dashboard/maestros/divisiones" },
    { titulo: "A Facturar", icono: Building2, count: afacturar, href: "/dashboard/maestros/afacturar" },
    { titulo: "Hera", icono: Building2, count: hera, href: "/dashboard/maestros/hera" },
  ]

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Maestros</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {secciones.map((seccion) => (
          <Link key={seccion.titulo} href={seccion.href}>
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>{seccion.titulo}</CardTitle>
                <seccion.icono className="w-5 h-5 text-gray-500" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{seccion.count}</div>
                <p className="text-sm text-gray-500">registros</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}