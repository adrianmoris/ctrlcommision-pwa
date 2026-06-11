import { Resend } from "resend"

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null

export async function sendResetEmail(email: string, token: string, baseUrl: string) {
  const resetUrl = `${baseUrl}/reset-password/${token}`

  if (!resend || process.env.NODE_ENV === "development") {
    console.log(`[DEV] Password reset link for ${email}: ${resetUrl}`)
    return
  }

  await resend.emails.send({
    from: "CtrlComisiones <noreply@ctrlcomisiones.com>",
    to: email,
    subject: "Recuperación de contraseña - CtrlComisiones",
    text: `Has solicitado recuperar tu contraseña. Haz clic en el siguiente enlace para restablecerla:\n\n${resetUrl}\n\nEste enlace expira en 1 hora.\n\nSi no solicitaste este cambio, ignora este mensaje.`,
  })
}
