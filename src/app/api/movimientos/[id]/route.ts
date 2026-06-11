import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { NextResponse } from "next/server"

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 })
  }

  const { id } = await params

  const movimiento = await db.movimiento.findUnique({
    where: { id },
    include: {
      empresa: true,
      hospital: true,
      cirujano: true,
      proveedor: true,
      product: true,
      division: true,
      afacturar: true,
      hera: true,
    },
  })

  if (!movimiento) {
    return NextResponse.json({ error: "Movimiento no encontrado" }, { status: 404 })
  }

  // Comercial solo puede ver sus propios movimientos
  if (session.user.role === "COMERCIAL" && movimiento.comercialId !== session.user.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 })
  }

  return NextResponse.json(movimiento)
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 })
  }

  const { id } = await params
  const body = await request.json()

  // Obtener movimiento existente
  const existing = await db.movimiento.findUnique({ where: { id } })
  if (!existing) {
    return NextResponse.json({ error: "Movimiento no encontrado" }, { status: 404 })
  }

  // Comercial solo puede editar sus propios movimientos
  if (session.user.role === "COMERCIAL" && existing.comercialId !== session.user.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 })
  }

  const updated = await db.movimiento.update({
    where: { id },
    data: {
      date: new Date(body.date),
      nhc: body.nhc,
      sip: body.sip,
      lote: body.lote,
      unidades: body.unidades,
      price: body.price,
      percentage: body.percentage,
      facturado: body.facturado,
      invoice: body.invoice,
      unitPrice: body.price,
      commisionReal: body.commisionReal,
      mes: body.mes,
      empresaId: body.empresaId || null,
      hospitalId: body.hospitalId || null,
      cirujanoId: body.cirujanoId || null,
      proveedorId: body.proveedorId || null,
      productId: body.productId || null,
      divisionId: body.divisionId || null,
      afacturarId: body.afacturarId || null,
      heraId: body.heraId || null,
    },
  })

  return NextResponse.json(updated)
}