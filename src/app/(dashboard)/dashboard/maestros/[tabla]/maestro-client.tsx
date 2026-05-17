'use client'

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { eliminarMaestro, editarMaestro } from "@/actions/maestros"
import { Pencil, Trash2 } from "lucide-react"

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

export function MaestoClient({ 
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
  const [editando, setEditando] = useState<string | null>(null)
  const [editData, setEditData] = useState<any>({})

  const handleEliminar = async (id: string) => {
    if (confirm(`¿Estás seguro de eliminar este ${nombres.singular.toLowerCase()}?`)) {
      await eliminarMaestro(tabla, id)
    }
  }

  const handleEditar = (item: Item) => {
    setEditando(item.id)
    setEditData({
      nombre: item.nombre,
      telefono: item.telefono || '',
      direccion: item.direccion || '',
      descripcion: item.descripcion || '',
    })
  }

  const handleGuardarEdit = async () => {
    const formData = new FormData()
    formData.append('tabla', tabla)
    formData.append('id', editando!)
    formData.append('nombre', editData.nombre)
    if (camposExtra.includes('telefono')) {
      formData.append('telefono', editData.telefono)
    }
    if (camposExtra.includes('direccion')) {
      formData.append('direccion', editData.direccion)
    }
    if (camposExtra.includes('descripcion')) {
      formData.append('descripcion', editData.descripcion)
    }
    
    await editarMaestro(formData)
    setEditando(null)
  }

  const handleCancelEdit = () => {
    setEditando(null)
    setEditData({})
  }

  return (
    <Card>
      <CardContent className="p-0">
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-medium">Nombre</th>
              {camposExtra.includes('telefono') && (
                <th className="px-4 py-3 text-left text-sm font-medium">Teléfono</th>
              )}
              {camposExtra.includes('direccion') && (
                <th className="px-4 py-3 text-left text-sm font-medium">Dirección</th>
              )}
              {camposExtra.includes('descripcion') && (
                <th className="px-4 py-3 text-left text-sm font-medium">Descripción</th>
              )}
              <th className="px-4 py-3 text-left text-sm font-medium">Estado</th>
              <th className="px-4 py-3 text-right text-sm font-medium">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {items.map((item: Item) => (
              <tr key={item.id} className="hover:bg-gray-50">
                {editando === item.id ? (
                  <>
                    <td className="px-4 py-3">
                      <Input 
                        value={editData.nombre} 
                        onChange={(e) => setEditData({...editData, nombre: e.target.value})}
                        className="w-full"
                      />
                    </td>
                    {camposExtra.includes('telefono') && (
                      <td className="px-4 py-3">
                        <Input 
                          value={editData.telefono} 
                          onChange={(e) => setEditData({...editData, telefono: e.target.value})}
                          className="w-full"
                        />
                      </td>
                    )}
                    {camposExtra.includes('direccion') && (
                      <td className="px-4 py-3">
                        <Input 
                          value={editData.direccion} 
                          onChange={(e) => setEditData({...editData, direccion: e.target.value})}
                          className="w-full"
                        />
                      </td>
                    )}
                    {camposExtra.includes('descripcion') && (
                      <td className="px-4 py-3">
                        <Input 
                          value={editData.descripcion} 
                          onChange={(e) => setEditData({...editData, descripcion: e.target.value})}
                          className="w-full"
                        />
                      </td>
                    )}
                    <td className="px-4 py-3">
                      <span className="text-green-600">Activo</span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex gap-2 justify-end">
                        <Button size="sm" onClick={handleGuardarEdit}>Guardar</Button>
                        <Button size="sm" variant="outline" onClick={handleCancelEdit}>Cancelar</Button>
                      </div>
                    </td>
                  </>
                ) : (
                  <>
                    <td className="px-4 py-3">{item.nombre}</td>
                    {camposExtra.includes('telefono') && (
                      <td className="px-4 py-3">{item.telefono || '-'}</td>
                    )}
                    {camposExtra.includes('direccion') && (
                      <td className="px-4 py-3">{item.direccion || '-'}</td>
                    )}
                    {camposExtra.includes('descripcion') && (
                      <td className="px-4 py-3">{item.descripcion || '-'}</td>
                    )}
                    <td className="px-4 py-3">
                      <span className="text-green-600">Activo</span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex gap-2 justify-end">
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => handleEditar(item)}
                        >
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => handleEliminar(item.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </>
                )}
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={camposExtra.length + 3} className="px-4 py-8 text-center text-gray-500">
                  No hay {nombres.plural.toLowerCase()} registrados
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </CardContent>
    </Card>
  )
}