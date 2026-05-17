"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"

interface Maestros {
  empresas: { id: string; nombre: string }[]
  hospitales: { id: string; nombre: string }[]
  cirujanos: { id: string; nombre: string }[]
  proveedores: { id: string; nombre: string }[]
  productos: { id: string; nombre: string }[]
  divisiones: { id: string; nombre: string }[]
  afacturar: { id: string; nombre: string }[]
  hera: { id: string; nombre: string }[]
}

const meses = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
]

export default function NuevoMovimientoPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [maestros, setMaestros] = useState<Maestros>({
    empresas: [],
    hospitales: [],
    cirujanos: [],
    proveedores: [],
    productos: [],
    divisiones: [],
    afacturar: [],
    hera: [],
  })
  const [form, setForm] = useState({
    date: new Date().toISOString().split("T")[0],
    nhc: "",
    sip: "",
    lote: "",
    unidades: "1",
    price: "",
    percentage: "10",
    facturado: false,
    invoice: "",
    empresaId: "" as string,
    hospitalId: "" as string,
    cirujanoId: "" as string,
    proveedorId: "" as string,
    productId: "" as string,
    divisionId: "" as string,
    afacturarId: "" as string,
    heraId: "" as string,
  })

  // Cargar maestros
  useEffect(() => {
    async function fetchMaestros() {
      const res = await fetch("/api/maestros")
      const data = await res.json()
      setMaestros(data)
    }
    fetchMaestros()
  }, [])

  // Calcular comisión automáticamente
  const calculateCommision = () => {
    const price = parseFloat(form.price) || 0
    const percentage = parseFloat(form.percentage) || 0
    return (price * percentage / 100).toFixed(2)
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    const mes = meses[new Date(form.date).getMonth()]
    
    const res = await fetch("/api/movimientos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        unidades: parseInt(form.unidades),
        price: parseFloat(form.price),
        percentage: parseFloat(form.percentage),
        unitPrice: parseFloat(form.price),
        commisionReal: parseFloat(calculateCommision()),
        mes,
      }),
    })

    setLoading(false)

    if (res.ok) {
      router.push("/dashboard/movimientos")
    } else {
      alert("Error al guardar")
    }
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Nuevo Movimiento</h1>

      <form onSubmit={onSubmit} className="space-y-6">
        {/* Datos principales */}
        <Card>
          <CardHeader>
            <CardTitle>Datos del Movimiento</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Fecha *</Label>
                <Input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  required
                />
              </div>
              
               <div className="space-y-2">
                 <Label>Empresa *</Label>
                 <Select
                   value={form.empresaId}
                   onValueChange={(v) => setForm({ ...form, empresaId: v || "" })}
                   required
                 >
                   <SelectTrigger>
                     <SelectValue>
                       {form.empresaId ? maestros.empresas.find(e => e.id === form.empresaId)?.nombre ?? 'Seleccionar empresa' : 'Seleccionar empresa'}
                     </SelectValue>
                   </SelectTrigger>
                   <SelectContent>
                     {maestros.empresas.map((e) => (
                       <SelectItem key={e.id} value={e.id}>{e.nombre}</SelectItem>
                     ))}
                   </SelectContent>
                 </Select>
               </div>

              <div className="space-y-2">
                <Label>NHC</Label>
                <Input
                  value={form.nhc}
                  onChange={(e) => setForm({ ...form, nhc: e.target.value })}
                  placeholder="NHC del paciente"
                />
              </div>

              <div className="space-y-2">
                <Label>SIP</Label>
                <Input
                  value={form.sip}
                  onChange={(e) => setForm({ ...form, sip: e.target.value })}
                  placeholder="SIP del paciente"
                />
              </div>

              <div className="space-y-2">
                <Label>Lote</Label>
                <Input
                  value={form.lote}
                  onChange={(e) => setForm({ ...form, lote: e.target.value })}
                  placeholder="Número de lote"
                />
              </div>

              <div className="space-y-2">
                <Label>Unidades</Label>
                <Input
                  type="number"
                  value={form.unidades}
                  onChange={(e) => setForm({ ...form, unidades: e.target.value })}
                  min="1"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Datos comerciales */}
        <Card>
          <CardHeader>
            <CardTitle>Datos Comerciales</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Precio *</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  placeholder="0.00"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Porcentaje (%)</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={form.percentage}
                  onChange={(e) => setForm({ ...form, percentage: e.target.value })}
                  placeholder="10"
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label>Comisión (calculada)</Label>
                <div className="text-2xl font-bold text-green-600">
                  €{calculateCommision()}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Relaciones */}
        <Card>
          <CardHeader>
            <CardTitle>Relaciones</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <div className="space-y-2">
                 <Label>Hospital</Label>
                 <Select
                   value={form.hospitalId}
                   onValueChange={(v) => setForm({ ...form, hospitalId: v || "" })}
                 >
                   <SelectTrigger>
                     <SelectValue>
                       {form.hospitalId ? maestros.hospitales.find(h => h.id === form.hospitalId)?.nombre ?? 'Seleccionar hospital' : 'Seleccionar hospital'}
                     </SelectValue>
                   </SelectTrigger>
                   <SelectContent>
                     {maestros.hospitales.map((h) => (
                       <SelectItem key={h.id} value={h.id}>{h.nombre}</SelectItem>
                     ))}
                   </SelectContent>
                 </Select>
               </div>

               <div className="space-y-2">
                 <Label>Cirujano</Label>
                 <Select
                   value={form.cirujanoId}
                   onValueChange={(v) => setForm({ ...form, cirujanoId: v || "" })}
                 >
                   <SelectTrigger>
                     <SelectValue>
                       {form.cirujanoId ? maestros.cirujanos.find(c => c.id === form.cirujanoId)?.nombre ?? 'Seleccionar cirujano' : 'Seleccionar cirujano'}
                     </SelectValue>
                   </SelectTrigger>
                   <SelectContent>
                     {maestros.cirujanos.map((c) => (
                       <SelectItem key={c.id} value={c.id}>{c.nombre}</SelectItem>
                     ))}
                   </SelectContent>
                 </Select>
               </div>

               <div className="space-y-2">
                 <Label>Proveedor</Label>
                 <Select
                   value={form.proveedorId}
                   onValueChange={(v) => setForm({ ...form, proveedorId: v || "" })}
                 >
                   <SelectTrigger>
                     <SelectValue>
                       {form.proveedorId ? maestros.proveedores.find(p => p.id === form.proveedorId)?.nombre ?? 'Seleccionar proveedor' : 'Seleccionar proveedor'}
                     </SelectValue>
                   </SelectTrigger>
                   <SelectContent>
                     {maestros.proveedores.map((p) => (
                       <SelectItem key={p.id} value={p.id}>{p.nombre}</SelectItem>
                     ))}
                   </SelectContent>
                 </Select>
               </div>

               <div className="space-y-2">
                 <Label>Producto</Label>
                 <Select
                   value={form.productId}
                   onValueChange={(v) => setForm({ ...form, productId: v || "" })}
                 >
                   <SelectTrigger>
                     <SelectValue>
                       {form.productId ? maestros.productos.find(p => p.id === form.productId)?.nombre ?? 'Seleccionar producto' : 'Seleccionar producto'}
                     </SelectValue>
                   </SelectTrigger>
                   <SelectContent>
                     {maestros.productos.map((p) => (
                       <SelectItem key={p.id} value={p.id}>{p.nombre}</SelectItem>
                     ))}
                   </SelectContent>
                 </Select>
               </div>

               <div className="space-y-2">
                 <Label>División</Label>
                 <Select
                   value={form.divisionId}
                   onValueChange={(v) => setForm({ ...form, divisionId: v || "" })}
                 >
                   <SelectTrigger>
                     <SelectValue>
                       {form.divisionId ? maestros.divisiones.find(d => d.id === form.divisionId)?.nombre ?? 'Seleccionar división' : 'Seleccionar división'}
                     </SelectValue>
                   </SelectTrigger>
                   <SelectContent>
                     {maestros.divisiones.map((d) => (
                       <SelectItem key={d.id} value={d.id}>{d.nombre}</SelectItem>
                     ))}
                   </SelectContent>
                 </Select>
               </div>

               <div className="space-y-2">
                 <Label>A Facturar</Label>
                 <Select
                   value={form.afacturarId}
                   onValueChange={(v) => setForm({ ...form, afacturarId: v || "" })}
                 >
                   <SelectTrigger>
                     <SelectValue>
                       {form.afacturarId ? maestros.afacturar.find(a => a.id === form.afacturarId)?.nombre ?? 'Seleccionar' : 'Seleccionar'}
                     </SelectValue>
                   </SelectTrigger>
                   <SelectContent>
                     {maestros.afacturar.map((a) => (
                       <SelectItem key={a.id} value={a.id}>{a.nombre}</SelectItem>
                     ))}
                   </SelectContent>
                 </Select>
               </div>
            </div>
          </CardContent>
        </Card>

        {/* Facturación */}
        <Card>
          <CardHeader>
            <CardTitle>Facturación</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="facturado"
                checked={form.facturado}
                onCheckedChange={(checked) => setForm({ ...form, facturado: checked as boolean })}
              />
              <Label htmlFor="facturado">Facturado</Label>
            </div>

            {form.facturado && (
              <div className="space-y-2">
                <Label>Invoice</Label>
                <Input
                  value={form.invoice}
                  onChange={(e) => setForm({ ...form, invoice: e.target.value })}
                  placeholder="Número de factura"
                />
              </div>
            )}
          </CardContent>
        </Card>

        {/* Submit */}
        <div className="flex gap-4 justify-end">
          <Button type="button" variant="outline" onClick={() => router.back()}>
            Cancelar
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? "Guardando..." : "Guardar Movimiento"}
          </Button>
        </div>
      </form>
    </div>
  )
}