'use client'

import { useState } from "react"
import { crearMaestro, editarMaestro, eliminarMaestro } from "@/actions/maestros"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { MaestoClient } from "./maestro-client"

interface Item {
  id: string
  nombre: string
  telefono?: string | null
  direccion?: string | null
  descripcion?: string | null
}

interface Nombres {
  singular: string
  plural: string
}

export function MaestroPageClient({ 
  items, 
  tabla, 
  nombres, 
  camposExtra 
}: { 
  items: any[], 
  tabla: string, 
  nombres: Nombres,
  camposExtra: string[]
}) {
  const [showForm, setShowForm] = useState(false)

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">{nombres.plural}</h1>
        <Button onClick={() => setShowForm(!showForm)}>
          Nuevo {nombres.singular}
        </Button>
      </div>

      {/* Formulario nuevo */}
      <Card id="nuevo-form" className={`mb-6 ${showForm ? '' : 'hidden'}`}>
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
            <Button type="submit" onClick={() => setShowForm(false)}>Guardar</Button>
          </form>
        </CardContent>
      </Card>

      {/* Listado con edición y eliminación */}
      <MaestoClient 
        items={items} 
        tabla={tabla} 
        nombres={nombres} 
        camposExtra={camposExtra}
      />
    </div>
  )
}