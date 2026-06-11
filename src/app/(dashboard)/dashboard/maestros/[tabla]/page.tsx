import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { redirect } from "next/navigation"
import { MaestroPageClient } from "./maestro-page-client"

const tablasPermitidas = ['empresas', 'hospitales', 'cirujanos', 'proveedores', 'productos', 'divisiones', 'afacturar', 'hera']

const nombresTablas: Record<string, { singular: string, plural: string }> = {
  empresas: { singular: 'Empresa', plural: 'Empresas' },
  hospitales: { singular: 'Hospital', plural: 'Hospitales' },
  cirujanos: { singular: 'Cirujano', plural: 'Cirujanos' },
  proveedores: { singular: 'Proveedor', plural: 'Proveedores' },
  productos: { singular: 'Producto', plural: 'Productos' },
  divisiones: { singular: 'División', plural: 'Divisiones' },
  afacturar: { singular: 'A Facturar', plural: 'A Facturar' },
  hera: { singular: 'Hera', plural: 'Hera' },
}

const modelos: Record<string, any> = {
  empresas: db.empresa,
  hospitales: db.hospital,
  cirujanos: db.cirujano,
  proveedores: db.proveedor,
  productos: db.product,
  divisiones: db.division,
  afacturar: db.aFacturar,
  hera: db.hera,
}

export default async function MaestroPage({ params }: { params: Promise<{ tabla: string }> }) {
  const { tabla } = await params
  const session = await auth()
  
  if (!session || String(session.user.role) !== "ADMIN") {
    redirect("/dashboard")
  }
  
  if (!tablasPermitidas.includes(tabla)) {
    redirect("/dashboard/maestros")
  }

  const modelo = modelos[tabla]
  const items = await modelo.findMany({
    where: { status: true },
    orderBy: { nombre: 'asc' }
  })

  const nombres = nombresTablas[tabla]

  const camposExtra: Record<string, string[]> = {
    hospitales: ['direccion', 'telefono'],
    cirujanos: ['telefono'],
    proveedores: ['direccion', 'telefono'],
    productos: ['descripcion'],
    hera: ['descripcion'],
  }

  return (
    <MaestroPageClient 
      items={items} 
      tabla={tabla} 
      nombres={nombres} 
      camposExtra={camposExtra[tabla] || []}
    />
  )
}