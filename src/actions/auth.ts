"use server"

import { z } from "zod"
import { hash } from "bcryptjs"
import { randomBytes } from "node:crypto"
import { db } from "@/lib/db"
import { sendResetEmail } from "@/lib/email"

function getBaseUrl(): string {
  if (process.env.NEXTAUTH_URL) return process.env.NEXTAUTH_URL
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`
  return "http://localhost:3000"
}

const forgotPasswordSchema = z.object({
  email: z.string().email("Email inválido"),
})

const resetPasswordSchema = z.object({
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
})

export type ForgotPasswordState = {
  success: boolean
  message: string
}

export async function forgotPassword(
  prevState: ForgotPasswordState,
  formData: FormData
): Promise<ForgotPasswordState> {
  const email = formData.get("email") as string

  const validation = forgotPasswordSchema.safeParse({ email })
  if (!validation.success) {
    return {
      success: false,
      message: validation.error.issues[0]?.message ?? "Email inválido",
    }
  }

  try {
    // Rate limit: check for a token created in the last 60s for this email
    const recentToken = await db.passwordResetToken.findFirst({
      where: {
        email,
        createdAt: { gte: new Date(Date.now() - 60_000) },
      },
    })

    if (recentToken) {
      // Don't reveal whether the token exists — same message as success
      return {
        success: true,
        message:
          "Si el email existe, recibirás un enlace de recuperación",
      }
    }

    // Check if user exists (don't reveal the result)
    const user = await db.user.findUnique({
      where: { email },
      select: { id: true },
    })

    if (!user) {
      // No info leak — return same generic success
      return {
        success: true,
        message:
          "Si el email existe, recibirás un enlace de recuperación",
      }
    }

    // Generate token
    const token = randomBytes(32).toString("hex")
    const expires = new Date(Date.now() + 60 * 60 * 1000) // 1 hour

    await db.passwordResetToken.create({
      data: {
        email,
        token,
        expires,
      },
    })

    // Send email (dev mode logs to console)
    await sendResetEmail(email, token, getBaseUrl())

    return {
      success: true,
      message:
        "Si el email existe, recibirás un enlace de recuperación",
    }
  } catch (error) {
    console.error("forgotPassword error:", error)
    return {
      success: false,
      message: "Error al enviar el email. Intenta de nuevo.",
    }
  }
}

export type ResetPasswordState = {
  success: boolean
  message: string
}

export async function resetPassword(
  prevState: ResetPasswordState,
  formData: FormData
): Promise<ResetPasswordState> {
  const token = formData.get("token") as string
  const password = formData.get("password") as string
  const confirm = formData.get("confirm") as string

  if (!token) {
    return { success: false, message: "Token inválido" }
  }

  if (password !== confirm) {
    return { success: false, message: "Las contraseñas no coinciden" }
  }

  const validation = resetPasswordSchema.safeParse({ password })
  if (!validation.success) {
    return {
      success: false,
      message: validation.error.issues[0]?.message ?? "Contraseña inválida",
    }
  }

  try {
    // Find valid token
    const resetToken = await db.passwordResetToken.findUnique({
      where: { token },
    })

    if (!resetToken || resetToken.used || resetToken.expires < new Date()) {
      return { success: false, message: "Enlace inválido o expirado" }
    }

    // Find user by email
    const user = await db.user.findUnique({
      where: { email: resetToken.email },
      select: { id: true },
    })

    if (!user) {
      return { success: false, message: "Enlace inválido o expirado" }
    }

    // Hash new password
    const hashedPassword = await hash(password, 12)

    // Update user password and increment tokenVersion (invalidates all existing sessions)
    await db.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        tokenVersion: { increment: 1 },
      },
    })

    // Mark token as used
    await db.passwordResetToken.update({
      where: { id: resetToken.id },
      data: { used: true },
    })

    return { success: true, message: "Contraseña actualizada correctamente" }
  } catch (error) {
    console.error("resetPassword error:", error)
    return {
      success: false,
      message: "Error al restablecer la contraseña. Intenta de nuevo.",
    }
  }
}
