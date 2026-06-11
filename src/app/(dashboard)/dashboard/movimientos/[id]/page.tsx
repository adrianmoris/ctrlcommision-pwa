"use client"

import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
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

interface Movimiento {
  id: string
  date: string
  nhc: string | null
  sip: string | null
  lote: string | null
  unidades: number
  price: number
  percentage: number
  facturado: boolean
  invoice: string | null
  commisionReal: number
  mes: string | null
  empresaId: string | null
  hospitalId: string | null
  cirujanoId: string | null
  proveedorId: string | null
  productId: string | null
  divisionId: string | null
  afacturarId: string | null
  heraId: string | null
}

const meses = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
]

export default function EditarMovimientoPage() {
  const router = useRouter()
  const params = useParams()
  const id = params.id as string
  
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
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
  const [form, setForm] = useState<{
    date: string
    nhc: string
    sip: string
    lote: string
    unidades: string
    price: string
    percentage: string
    facturado: boolean
    invoice: string
    empresaId: string
    hospitalId: string
    cirujanoId: string
    proveedorId: string
    productId: string
    divisionId: string
    afacturarId: string
    heraId: string
  }>({
    date: "",
    nhc: "",
    sip: "",
    lote: "",
    unidades: "1",
    price: "",
    percentage: "10",
    facturado: false,
    invoice: "",
    empresaId: "",
    hospitalId: "",
    cirujanoId: "",
    proveedorId: "",
    productId: "",
    divisionId: "",
    afacturarId: "",
    heraId: "",
  })

  useEffect(() => {
    async function fetchData() {
      const maestrosRes = await fetch("/api/maestros")
      const maestrosData = await maestrosRes.json()
      setMaestros(maestrosData)

      const movRes = await fetch(`/api/movimientos/${id}`)
      if (movRes.ok) {
        const mov: Movimiento = await movRes.json()
        setForm({
          date: mov.date ? new Date(mov.date).toISOString().split("T")[0] : "",
          nhc: mov.nhc || "",
          sip: mov.sip || "",
          lote: mov.lote || "",
          unidades: String(mov.unidades),
          price: String(mov.price),
          percentage: String(mov.percentage),
          facturado: mov.facturado,
          invoice: mov.invoice || "",
          empresaId: mov.empresaId ?? "",
          hospitalId: mov.hospitalId ?? "",
          cirujanoId: mov.cirujanoId ?? "",
          proveedorId: mov.proveedorId ?? "",
          productId: mov.productId ?? "",
          divisionId: mov.divisionId ?? "",
          afacturarId: mov.afacturarId ?? "",
          heraId: mov.heraId ?? "",
        })
      }
      setLoading(false)
    }
    fetchData()
  }, [id])

  const handleSelectChange = (field: keyof typeof form, value: string | null) => {
    setForm((prev) => ({ ...prev, [field]: value || "" }))
  }

  const calculateCommision = () => {
    const price = parseFloat(form.price) || 0
    const percentage = parseFloat(form.percentage) || 0
    return (price * percentage / 100).toFixed(2)
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)

    const mes = meses[new Date(form.date).getMonth()]
    
    const res = await fetch(`/api/movimientos/${id}`, {
      method: "PUT",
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

    setSaving(false)

    if (res.ok) {
      router.push("/dashboard/movimientos")
    } else {
      alert("Error al guardar")
    }
  }

  if (loading) {
    return (
      <div className="p-6">
        <p>Cargando...</p>
      </div>
    )
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Editar Movimiento</h1>
        <Button variant="outline" onClick={() => router.push("/dashboard/movimientos")}>
          Volver
        </Button>
      </div>

      <form onSubmit={onSubmit} className="space-y-6">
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
                  onValueChange={(value) => handleSelectChange("empresaId", value)}
                  required
                >
                  <SelectTrigger>
                    <SelectValue>
                      {form.empresaId ? maestros.empresas.find(e => e.id === form.empresaId)?.nombre ?? 'Seleccionar empresa' : 'Seleccionar empresa'}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {maestros.empresas.map((e) => (
                      <SelectItem key={e.id} value={e.id}>
                        {e.nombre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>NHC</Label>
                <Input
                  value={form.nhc}
                  onChange={(e) => setForm({ ...form, nhc: e.target.value })}
                  placeholder="NHC"
                />
              </div>
              <div className="space-y-2">
                <Label>SIP</Label>
                <Input
                  value={form.sip}
                  onChange={(e) => setForm({ ...form, sip: e.target.value })}
                  placeholder="SIP"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Datos Médicos</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Hospital</Label>
                <Select
                  value={form.hospitalId}
                  onValueChange={(value) => handleSelectChange("hospitalId", value)}
                >
                  <SelectTrigger>
                    <SelectValue>
                      {form.hospitalId ? maestros.hospitales.find(h => h.id === form.hospitalId)?.nombre ?? 'Seleccionar hospital' : 'Seleccionar hospital'}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {maestros.hospitales.map((h) => (
                      <SelectItem key={h.id} value={h.id}>
                        {h.nombre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Cirujano</Label>
                <Select
                  value={form.cirujanoId}
                  onValueChange={(value) => handleSelectChange("cirujanoId", value)}
                >
                  <SelectTrigger>
                    <SelectValue>
                      {form.cirujanoId ? maestros.cirujanos.find(c => c.id === form.cirujanoId)?.nombre ?? 'Seleccionar cirujano' : 'Seleccionar cirujano'}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {maestros.cirujanos.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.nombre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Proveedor</Label>
                <Select
                  value={form.proveedorId}
                  onValueChange={(value) => handleSelectChange("proveedorId", value)}
                >
                  <SelectTrigger>
                    <SelectValue>
                      {form.proveedorId ? maestros.proveedores.find(p => p.id === form.proveedorId)?.nombre ?? 'Seleccionar proveedor' : 'Seleccionar proveedor'}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {maestros.proveedores.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.nombre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Producto</Label>
                <Select
                  value={form.productId}
                  onValueChange={(value) => handleSelectChange("productId", value)}
                >
                  <SelectTrigger>
                    <SelectValue>
                      {form.productId ? maestros.productos.find(p => p.id === form.productId)?.nombre ?? 'Seleccionar producto' : 'Seleccionar producto'}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {maestros.productos.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.nombre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>División</Label>
                <Select
                  value={form.divisionId}
                  onValueChange={(value) => handleSelectChange("divisionId", value)}
                >
                  <SelectTrigger>
                    <SelectValue>
                      {form.divisionId ? maestros.divisiones.find(d => d.id === form.divisionId)?.nombre ?? 'Seleccionar división' : 'Seleccionar división'}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {maestros.divisiones.map((d) => (
                      <SelectItem key={d.id} value={d.id}>
                        {d.nombre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Lote</Label>
                <Input
                  value={form.lote}
                  onChange={(e) => setForm({ ...form, lote: e.target.value })}
                  placeholder="Lote"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Datos Económicos</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Precio *</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Porcentaje (%) *</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={form.percentage}
                  onChange={(e) => setForm({ ...form, percentage: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Comisión</Label>
                <Input value={`€${calculateCommision()}`} disabled />
              </div>
              <div className="space-y-2">
                <Label>Unidades</Label>
                <Input
                  type="number"
                  value={form.unidades}
                  onChange={(e) => setForm({ ...form, unidades: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>A Facturar</Label>
                <Select
                  value={form.afacturarId}
                  onValueChange={(value) => handleSelectChange("afacturarId", value)}
                >
                  <SelectTrigger>
                    <SelectValue>
                      {form.afacturarId ? maestros.afacturar.find(a => a.id === form.afacturarId)?.nombre ?? 'Seleccionar' : 'Seleccionar'}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {maestros.afacturar.map((a) => (
                      <SelectItem key={a.id} value={a.id}>
                        {a.nombre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Hera</Label>
                <Select
                  value={form.heraId}
                  onValueChange={(value) => handleSelectChange("heraId", value)}
                >
                  <SelectTrigger>
                    <SelectValue>
                      {form.heraId ? maestros.hera.find(h => h.id === form.heraId)?.nombre ?? 'Seleccionar' : 'Seleccionar'}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {maestros.hera.map((h) => (
                      <SelectItem key={h.id} value={h.id}>
                        {h.nombre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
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
                <Label>Factura</Label>
                <Input
                  value={form.invoice}
                  onChange={(e) => setForm({ ...form, invoice: e.target.value })}
                  placeholder="Número de factura"
                />
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex justify-end gap-4">
          <Button type="button" variant="outline" onClick={() => router.push("/dashboard/movimientos")}>
            Cancelar
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? "Guardando..." : "Guardar"}
          </Button>
        </div>
      </form>
    </div>
  )
}