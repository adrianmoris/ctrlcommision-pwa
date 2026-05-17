'use server'

import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

export async function crearMaestro(formData: FormData) {
  const session = await auth()
  
  if (!session || session.user.role !== "ADMIN") {
    throw new Error("No autorizado")
  }

  const tabla = formData.get("tabla") as string
  const nombre = formData.get("nombre") as string
  const telefono = formData.get("telefono") as string | null
  const direccion = formData.get("direccion") as string | null
  const descripcion = formData.get("descripcion") as string | null

  if (!tabla || !nombre) {
    throw new Error("Faltan datos requeridos")
  }

  // Mapear tabla plural a modelo Prisma
  const modeloMap: Record<string, keyof typeof db> = {
    empresas: 'empresa',
    hospitales: 'hospital',
    cirujanos: 'cirujano',
    proveedores: 'proveedor',
    productos: 'product',
    divisiones: 'division',
    afacturar: 'aFacturar',
    hera: 'hera',
  }

  const modelo = modeloMap[tabla]
  if (!modelo) {
    throw new Error("Tabla inválida")
  }

  const data: any = { nombre }
  if (telefono) data.telefono = telefono
  if (direccion) data.direccion = direccion
  if (descripcion) data.descripcion = descripcion

  // @ts-ignore - acceso dinámico a modelos
  await db[modelo].create({ data })

  revalidatePath(`/dashboard/maestros/${tabla}`)
  revalidatePath(`/dashboard/maestros`)
}

export async function editarMaestro(formData: FormData) {
  const session = await auth()
  
  if (!session || session.user.role !== "ADMIN") {
    throw new Error("No autorizado")
  }

  const tabla = formData.get("tabla") as string
  const id = formData.get("id") as string
  const nombre = formData.get("nombre") as string
  const telefono = formData.get("telefono") as string | null
  const direccion = formData.get("direccion") as string | null
  const descripcion = formData.get("descripcion") as string | null

  if (!tabla || !id || !nombre) {
    throw new Error("Faltan datos requeridos")
  }

  const modeloMap: Record<string, keyof typeof db> = {
    empresas: 'empresa',
    hospitales: 'hospital',
    cirujanos: 'cirujano',
    proveedores: 'proveedor',
    productos: 'product',
    divisiones: 'division',
    afacturar: 'aFacturar',
    hera: 'hera',
  }

  const modelo = modeloMap[tabla]
  if (!modelo) {
    throw new Error("Tabla inválida")
  }

  const data: any = { nombre }
  if (telefono !== undefined) data.telefono = telefono || null
  if (direccion !== undefined) data.direccion = direccion || null
  if (descripcion !== undefined) data.descripcion = descripcion || null

  // @ts-ignore
  await db[modelo].update({
    where: { id },
    data,
  })

  revalidatePath(`/dashboard/maestros/${tabla}`)
}

export async function eliminarMaestro(tabla: string, id: string) {
  const session = await auth()
  
  if (!session || session.user.role !== "ADMIN") {
    throw new Error("No autorizado")
  }

  const modeloMap: Record<string, keyof typeof db> = {
    empresas: 'empresa',
    hospitales: 'hospital',
    cirujanos: 'cirujano',
    proveedores: 'proveedor',
    productos: 'product',
    divisiones: 'division',
    afacturar: 'aFacturar',
    hera: 'hera',
  }

  const modelo = modeloMap[tabla]
  if (!modelo) {
    throw new Error("Tabla inválida")
  }

  // Soft delete - marcar como inactivo
  // @ts-ignore
  await db[modelo].update({
    where: { id },
    data: { status: false },
  })

  revalidatePath(`/dashboard/maestros/${tabla}`)
}