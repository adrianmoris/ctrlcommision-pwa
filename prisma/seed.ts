import 'dotenv/config'
import { PrismaClient } from '@prisma/client'
import { hash } from 'bcryptjs'

const prisma = new PrismaClient()

// Datos de los dumps SQL - adaptados para seed
const datos = {
  empresas: [
    { nombre: 'CAJA SALUD' },
    { nombre: 'OTROS' },
    { nombre: 'ASISA' },
    { nombre: 'ADESLAS' },
    { nombre: 'DKV' },
    { nombre: 'MAPFRE' },
    { nombre: 'SANITAS' },
    { nombre: 'HOSPITAL' },
    { nombre: 'IMED' },
    { nombre: 'ORGOA' },
    { nombre: 'PRIVAT' },
    { nombre: 'TRAFICO' },
    { nombre: 'SERVASA' },
  ],
  
  hospitales: [
    { nombre: 'GENERAL VLC', direccion: 'Valencia' },
    { nombre: '9 DE OCTUBRE', direccion: 'Valencia' },
    { nombre: 'IMED VLC', direccion: 'Valencia' },
    { nombre: 'LA MALVA-ROSA', direccion: 'Valencia' },
    { nombre: 'CLINICA UNI', direccion: 'Valencia' },
    { nombre: 'HOSPITAL REY', direccion: 'Valencia' },
    { nombre: 'CENTRO MÉDICO', direccion: 'Valencia' },
    { nombre: 'CLÍNICA BENITO', direccion: 'Valencia' },
    { nombre: 'HOSPITAL DR. PESSET', direccion: 'Valencia' },
  ],

  cirujanos: [
    { nombre: 'JULIO LOPEZ', telefono: '611807090' },
    { nombre: 'ALAIN FLOR' },
    { nombre: 'ALEJANDRA HDEZ' },
    { nombre: 'ALIAGA' },
    { nombre: 'AMPARO ROCA' },
    { nombre: 'BADIA' },
    { nombre: 'BAS' },
    { nombre: 'BOTELLA' },
    { nombre: 'BURGUET' },
    { nombre: 'CINCU' },
    { nombre: 'CORTÉS' },
    { nombre: 'DE LA ROSA' },
    { nombre: 'DÉBORA MTNEZ' },
    { nombre: 'DUART' },
    { nombre: 'FERRÁNDEZ' },
    { nombre: 'GALLEGO' },
    { nombre: 'GARRIDO' },
    { nombre: 'GIOVANI' },
  ],

  proveedores: [
    { nombre: 'BIOSPINE', telefono: '' },
    { nombre: 'DILESA' },
    { nombre: 'ZIMMER' },
    { nombre: 'STRYKER' },
    { nombre: 'MEDTRONIC' },
    { nombre: 'JOHNSON & JOHNSON' },
    { nombre: 'BAYER' },
    { nombre: 'ROCHE' },
  ],

  productos: [
    { nombre: 'GASAS', descripcion: 'De algodón Hidrófilo' },
    { nombre: 'ANILLO HALO M' },
    { nombre: 'BIO1-0310' },
    { nombre: 'BIOSPINE-1643' },
    { nombre: 'CAJA EXP. PROCAYMAN 25X10' },
    { nombre: 'CAJA PROCAYMAN 25x7MM' },
    { nombre: 'CAJA PROCAYMAN 25x8MM' },
    { nombre: 'CAJA PROCAYMAN 25x9MM' },
    { nombre: 'CAJA PRORAY 12x14x6' },
    { nombre: 'CAJA PRORAY 14x16x5' },
    { nombre: 'CAJA PRORAY 5x14x12' },
    { nombre: 'CHIP 15cc' },
    { nombre: 'CHIP 30cc' },
  ],

  divisiones: [
    { nombre: 'OTROS' },
    { nombre: 'TRAUMA' },
    { nombre: 'CARDIO' },
    { nombre: 'NEURO' },
    { nombre: 'GENERAL' },
  ],

  afacturar: [
    { nombre: 'ADESLAS' },
    { nombre: 'ASISA' },
    { nombre: 'DKV' },
    { nombre: 'HOSPITAL' },
    { nombre: 'IMED' },
    { nombre: 'MAPFRE' },
    { nombre: 'ORGOA' },
    { nombre: 'PRIVAT' },
    { nombre: 'SANITAS' },
    { nombre: 'SERVASA' },
    { nombre: 'TRAFICO' },
  ],

  hera: [
    { nombre: 'BIOSPINE', descripcion: '' },
    { nombre: 'NDMOP22' },
    { nombre: 'GB-IP1.0' },
    { nombre: '32602C' },
    { nombre: '102.06.051206' },
  ],

  // Usuarios iniciales (comerciales)
  users: [
    { email: 'admin@ctrlcomisiones.com', password: 'admin123', name: 'Admin', role: 'ADMIN' },
    { email: 'manolo@ctrlcomisiones.com', password: 'comercial123', name: 'Manolo', role: 'COMERCIAL' },
    { email: 'pedro@ctrlcomisiones.com', password: 'comercial123', name: 'Pedro Lopez', role: 'COMERCIAL' },
    { email: 'jorge@ctrlcomisiones.com', password: 'comercial123', name: 'Jorge', role: 'COMERCIAL' },
    { email: 'alfredo@ctrlcomisiones.com', password: 'comercial123', name: 'Alfredo', role: 'COMERCIAL' },
  ],
}

async function main() {
  console.log('🌱 Starting seed...')

  // Crear usuarios
  for (const user of datos.users) {
    const hashedPassword = await hash(user.password, 10)
    await prisma.user.upsert({
      where: { email: user.email },
      update: {},
      create: {
        email: user.email,
        password: hashedPassword,
        name: user.name,
        role: user.role as any,
      },
    })
  }
  console.log('✅ Users created')

  // Crear maestros
  for (const e of datos.empresas) {
    await prisma.empresa.upsert({ where: { nombre: e.nombre }, update: {}, create: e })
  }
  for (const h of datos.hospitales) {
    await prisma.hospital.upsert({ where: { nombre: h.nombre }, update: {}, create: h })
  }
  for (const c of datos.cirujanos) {
    await prisma.cirujano.upsert({ where: { nombre: c.nombre }, update: {}, create: c })
  }
  for (const p of datos.proveedores) {
    await prisma.proveedor.upsert({ where: { nombre: p.nombre }, update: {}, create: p })
  }
  for (const p of datos.productos) {
    await prisma.product.upsert({ where: { nombre: p.nombre }, update: {}, create: p })
  }
  for (const d of datos.divisiones) {
    await prisma.division.upsert({ where: { nombre: d.nombre }, update: {}, create: d })
  }
  for (const a of datos.afacturar) {
    await prisma.aFacturar.upsert({ where: { nombre: a.nombre }, update: {}, create: a })
  }
  for (const h of datos.hera) {
    await prisma.hera.upsert({ where: { nombre: h.nombre }, update: {}, create: h })
  }
  console.log('✅ Maestros created')

  // Obtener IDs
  const empresa1 = await prisma.empresa.findUnique({ where: { nombre: 'CAJA SALUD' } })
  const hospital1 = await prisma.hospital.findUnique({ where: { nombre: 'GENERAL VLC' } })
  const cirujano1 = await prisma.cirujano.findUnique({ where: { nombre: 'JULIO LOPEZ' } })
  const proveedor1 = await prisma.proveedor.findUnique({ where: { nombre: 'BIOSPINE' } })
  const producto1 = await prisma.product.findUnique({ where: { nombre: 'GASAS' } })
  const division1 = await prisma.division.findUnique({ where: { nombre: 'OTROS' } })
  const comercial1 = await prisma.user.findFirst({ where: { role: 'COMERCIAL' } })
  const afacturar1 = await prisma.aFacturar.findUnique({ where: { nombre: 'ADESLAS' } })
  const hera1 = await prisma.hera.findUnique({ where: { nombre: 'BIOSPINE' } })

  // Crear movimientos de ejemplo
  if (empresa1 && comercial1) {
    await prisma.movimiento.createMany({
      data: [
        {
          date: new Date('2024-01-02'),
          nhc: '365305',
          sip: '4350233',
          lote: '0',
          unidades: 1,
          price: 1564.50,
          percentage: 10,
          facturado: true,
          invoice: '22/2024',
          commisionReal: 156.50,
          unitPrice: 1564.50,
          mes: 'Enero',
          empresaId: empresa1.id,
          comercialId: comercial1.id,
          hospitalId: hospital1?.id,
          cirujanoId: cirujano1?.id,
          proveedorId: proveedor1?.id,
          productId: producto1?.id,
          divisionId: division1?.id,
          afacturarId: afacturar1?.id,
          heraId: hera1?.id,
        },
        {
          date: new Date('2024-01-15'),
          nhc: '4790073',
          sip: '1174611',
          lote: '0',
          unidades: 1,
          price: 2564.61,
          percentage: 10,
          facturado: true,
          invoice: '25/2024',
          commisionReal: 256.46,
          unitPrice: 2564.61,
          mes: 'Enero',
          empresaId: empresa1.id,
          comercialId: comercial1.id,
        },
        {
          date: new Date('2024-02-10'),
          nhc: '123456',
          sip: '789012',
          lote: 'ABC123',
          unidades: 2,
          price: 890.00,
          percentage: 15,
          facturado: false,
          invoice: '',
          commisionReal: 133.50,
          unitPrice: 445.00,
          mes: 'Febrero',
          empresaId: empresa1.id,
          comercialId: comercial1.id,
        },
      ],
    })
    console.log('✅ Movimientos de ejemplo creados')
  }

  console.log('✨ Seed completed!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })