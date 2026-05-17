import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
  const session = await auth()
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const desde = searchParams.get("desde")
  const hasta = searchParams.get("hasta")

  const where: any = {}

  // Solo admin ve todos los movimientos
  if (session.user.role !== "ADMIN") {
    where.comercialId = session.user.id
  }

  if (desde) where.date = { ...where.date, gte: new Date(desde) }
  if (hasta) where.date = { ...where.date, lte: new Date(hasta) }

  const movimientos = await db.movimiento.findMany({
    where,
    include: {
      empresa: true,
      hospital: true,
      cirujano: true,
      product: true,
      comercial: true,
    },
    orderBy: { date: "desc" },
    take: 100,
  })

  return NextResponse.json(movimientos)
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 })
  }

  const body = await request.json()

  const movimiento = await db.movimiento.create({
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
      unitPrice: body.unitPrice,
      commisionReal: body.commisionReal,
      mes: body.mes,
      empresaId: body.empresaId,
      hospitalId: body.hospitalId || null,
      cirujanoId: body.cirujanoId || null,
      proveedorId: body.proveedorId || null,
      productId: body.productId || null,
      divisionId: body.divisionId || null,
      afacturarId: body.afacturarId || null,
      heraId: body.heraId || null,
      comercialId: session.user.role === "ADMIN" ? body.comercialId : session.user.id,
    },
  })

  return NextResponse.json(movimiento)
}