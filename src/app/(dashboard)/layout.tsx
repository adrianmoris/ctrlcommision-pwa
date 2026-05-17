import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { 
  LayoutDashboard, 
  FileText, 
  Users, 
  Package, 
  Building2, 
  UserCog,
  LogOut 
} from "lucide-react"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()

  if (!session) {
    redirect("/login")
  }

  const isAdmin = session.user.role === "ADMIN"

  const navItems = [
    { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard", exact: true },
    { href: "/dashboard/movimientos", icon: FileText, label: "Movimientos" },
    ...(isAdmin ? [
      { href: "/dashboard/maestros", icon: Users, label: "Maestros" },
    ] : []),
  ]

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col">
        <div className="p-4 border-b border-slate-800">
          <h1 className="text-xl font-bold">CtrlComisiones</h1>
          <p className="text-xs text-slate-400">{session.user.name}</p>
          <span className="text-xs bg-slate-700 px-2 py-0.5 rounded">
            {session.user.role === "ADMIN" ? "Admin" : "Comercial"}
          </span>
        </div>
        
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 px-3 py-2 rounded hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <form action="/api/auth/signout" method="POST">
            <Button 
              variant="ghost" 
              className="w-full justify-start text-slate-300 hover:text-white"
              type="submit"
            >
              <LogOut className="w-5 h-5 mr-2" />
              Cerrar sesión
            </Button>
          </form>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 bg-gray-50">
        {children}
      </main>
    </div>
  )
}