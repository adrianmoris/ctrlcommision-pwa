import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { NextResponse } from "next/server"

export async function GET() {
  const session = await auth()
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 })
  }

  const [empresas, hospitales, cirujanos, proveedores, productos, divisiones, afacturar, hera] = await Promise.all([
    db.empresa.findMany({ where: { status: true }, orderBy: { nombre: "asc" } }),
    db.hospital.findMany({ where: { status: true }, orderBy: { nombre: "asc" } }),
    db.cirujano.findMany({ where: { status: true }, orderBy: { nombre: "asc" } }),
    db.proveedor.findMany({ where: { status: true }, orderBy: { nombre: "asc" } }),
    db.product.findMany({ where: { status: true }, orderBy: { nombre: "asc" } }),
    db.division.findMany({ where: { status: true }, orderBy: { nombre: "asc" } }),
    db.aFacturar.findMany({ where: { status: true }, orderBy: { nombre: "asc" } }),
    db.hera.findMany({ where: { status: true }, orderBy: { nombre: "asc" } }),
  ])

  return NextResponse.json({
    empresas,
    hospitales,
    cirujanos,
    proveedores,
    productos,
    divisiones,
    afacturar,
    hera,
  })
}

export async function POST(request: Request) {
  const session = await auth()
  
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 })
  }

  const body = await request.json()
  const { tabla, nombre, telefono, direccion, descripcion } = body

  let nuevo
  switch (tabla) {
    case "empresa":
      nuevo = await db.empresa.create({ data: { nombre } })
      break
    case "hospital":
      nuevo = await db.hospital.create({ data: { nombre, direccion, telefono } })
      break
    case "cirujano":
      nuevo = await db.cirujano.create({ data: { nombre, telefono } })
      break
    case "proveedor":
      nuevo = await db.proveedor.create({ data: { nombre, direccion, telefono } })
      break
    case "producto":
      nuevo = await db.product.create({ data: { nombre, descripcion } })
      break
    case "division":
      nuevo = await db.division.create({ data: { nombre } })
      break
    case "afacturar":
      nuevo = await db.aFacturar.create({ data: { nombre } })
      break
    case "hera":
      nuevo = await db.hera.create({ data: { nombre, descripcion } })
      break
    default:
      return NextResponse.json({ error: "Tabla inválida" }, { status: 400 })
  }

  return NextResponse.json(nuevo)
}