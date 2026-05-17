import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { redirect } from "next/navigation"
import { crearMaestro, editarMaestro, eliminarMaestro } from "@/actions/maestros"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { MaestoClient } from "./maestro-client"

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

export default async function MaestroPage({ params }: { params: { tabla: string } }) {
  const session = await auth()
  
  if (!session || session.user.role !== "ADMIN") {
    redirect("/dashboard")
  }

  const tabla = params.tabla
  
  if (!tablasPermitidas.includes(tabla)) {
    redirect("/dashboard/maestros")
  }

  const modelo = modelos[tabla]
  const items = await modelo.findMany({
    where: { status: true },
    orderBy: { nombre: 'asc' }
  })

  const nombres = nombresTablas[tabla]

  // Determinar campos adicionales según la tabla
  const camposExtra = {
    hospitales: ['direccion', 'telefono'],
    cirujanos: ['telefono'],
    proveedores: ['direccion', 'telefono'],
    productos: ['descripcion'],
    hera: ['descripcion'],
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">{nombres.plural}</h1>
        <Button onClick={() => document.getElementById('nuevo-form')?.classList.toggle('hidden')}>
          Nuevo {nombres.singular}
        </Button>
      </div>

      {/* Formulario nuevo */}
      <Card id="nuevo-form" className="mb-6 hidden">
        <CardHeader>
          <CardTitle>Nuevo {nombres.singular}</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={crearMaestro} className="space-y-4">
            <input type="hidden" name="tabla" value={tabla} />
            <div className="space-y-2">
              <Label>Nombre *</Label>
              <Input name="nombre" required placeholder={`Nombre del ${nombres.singular.toLowerCase()}`} />
            </div>
            {(tabla === 'hospitales' || tabla === 'proveedores') && (
              <>
                <div className="space-y-2">
                  <Label>Dirección</Label>
                  <Input name="direccion" placeholder="Dirección" />
                </div>
                <div className="space-y-2">
                  <Label>Teléfono</Label>
                  <Input name="telefono" placeholder="Teléfono" />
                </div>
              </>
            )}
            {(tabla === 'productos' || tabla === 'hera') && (
              <div className="space-y-2">
                <Label>Descripción</Label>
                <Input name="descripcion" placeholder="Descripción" />
              </div>
            )}
            {tabla === 'cirujanos' && (
              <div className="space-y-2">
                <Label>Teléfono</Label>
                <Input name="telefono" placeholder="Teléfono" />
              </div>
            )}
            <Button type="submit">Guardar</Button>
          </form>
        </CardContent>
      </Card>

      {/* Listado con edición y eliminación */}
      <MaestoClient 
        items={items} 
        tabla={tabla} 
        nombres={nombres} 
        camposExtra={camposExtra[tabla as keyof typeof camposExtra] || []}
      />
    </div>
  )
}