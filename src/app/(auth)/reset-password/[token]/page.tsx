"use client"

import { useActionState } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { resetPassword, type ResetPasswordState } from "@/actions/auth"

const initialState: ResetPasswordState = {
  success: false,
  message: "",
}

export default function ResetPasswordPage() {
  const params = useParams()
  const token = params.token as string

  const [state, formAction, pending] = useActionState(
    resetPassword,
    initialState
  )

  if (state.success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold">
              Contraseña actualizada
            </CardTitle>
            <CardDescription>
              Tu contraseña se ha restablecido correctamente.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mt-6 text-center">
              <Link
                href="/login"
                className="text-blue-600 hover:underline text-sm"
              >
                Iniciar sesión
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">
            Restablecer contraseña
          </CardTitle>
          <CardDescription>
            Ingresa tu nueva contraseña.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={formAction} className="space-y-4">
            <input type="hidden" name="token" value={token} />
            {state.message && (
              <div
                className={`p-3 rounded-md text-sm ${
                  state.success
                    ? "bg-green-50 text-green-700"
                    : "bg-red-50 text-red-600"
                }`}
              >
                {state.message}
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="password">Nueva contraseña</Label>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="Mínimo 6 caracteres"
                required
                minLength={6}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm">Confirmar contraseña</Label>
              <Input
                id="confirm"
                name="confirm"
                type="password"
                placeholder="Repite la contraseña"
                required
                minLength={6}
              />
            </div>
            <Button type="submit" className="w-full" disabled={pending}>
              {pending ? "Actualizando..." : "Restablecer contraseña"}
            </Button>
          </form>
          <div className="mt-6 text-center">
            <Link
              href="/login"
              className="text-blue-600 hover:underline text-sm"
            >
              Volver al inicio de sesión
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
