import { BrevoClient } from '@getbrevo/brevo'

const brevo = new BrevoClient({
    apiKey: process.env.BREVO_API_KEY!,
})

export interface SendPasswordResetProps {
    toEmail: string
    toName: string
    resetUrl: string
    lang?: 'pt' | 'en'
}

export interface SendTwoFactorCodeProps {
    toEmail: string
    toName: string
    code: string
    lang?: 'pt' | 'en'
}

export async function sendPasswordResetEmail({
    toEmail,
    toName,
    resetUrl,
    lang = 'pt',
}: SendPasswordResetProps) {
    const sender = {
        name: process.env.BREVO_SENDER_NAME ?? 'Tempero Caraguá',
        email: process.env.BREVO_SENDER_EMAIL ?? 'noreply@temperocaraqua.com.br',
    }

    const isEnglish = lang === 'en'

    const subject = isEnglish
        ? 'Password reset - Tempero Caraguá'
        : 'Redefinição de senha - Tempero Caraguá'

    const htmlContent = `
        <!DOCTYPE html>
        <html lang="${isEnglish ? 'en' : 'pt-BR'}">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0;">
            <div style="max-width: 600px; margin: 40px auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px; background-color: #ffffff;">
                <div style="text-align: center; margin-bottom: 24px;">
                    <h1 style="color: #2c5e2e; margin: 0; font-size: 24px;">Tempero Caraguá</h1>
                    <p style="color: #666; font-size: 14px; margin: 4px 0 0;">${isEnglish ? 'Flavors of caiçara gastronomy' : 'Sabores da gastronomia caiçara'}</p>
                </div>

                <h2 style="color: #1f2937; font-size: 20px; margin-bottom: 16px;">${isEnglish ? 'Password reset' : 'Redefinição de senha'}</h2>

                <p style="color: #4b5563; font-size: 16px; margin-bottom: 24px;">
                    Olá, <strong>${toName}</strong>,<br><br>
                    ${isEnglish
                        ? 'We received a request to reset the password for your account at Tempero Caraguá.'
                        : 'Recebemos uma solicitação para redefinir a senha da sua conta no Tempero Caraguá.'}
                </p>

                <div style="text-align: center; margin: 32px 0;">
                    <a href="${resetUrl}"
                       style="background-color: #f59e0b; color: #ffffff; padding: 14px 28px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px; display: inline-block;">
                        ${isEnglish ? 'Reset Password' : 'Redefinir Senha'}
                    </a>
                </div>

                <p style="color: #4b5563; font-size: 14px; margin-bottom: 8px;">
                    ${isEnglish ? 'This link is valid for only <strong>10 minutes</strong>.' : 'Este link é válido por apenas <strong>10 minutos</strong>.'}
                </p>
                <p style="color: #4b5563; font-size: 14px; margin-bottom: 24px;">
                    ${isEnglish ? 'If you did not request this reset, ignore this email. Your password will not be changed.' : 'Se você não solicitou esta redefinição, ignore este e-mail. Sua senha não será alterada.'}
                </p>

                <hr style="border: 0; border-top: 1px solid #e5e7eb; margin: 24px 0;">

                <p style="color: #9ca3af; font-size: 12px; text-align: center;">
                    ${isEnglish
                        ? 'Tempero Caraguá - Preserving the knowledge of caiçara gastronomy from Caraguatatuba<br>This is an automated email, do not reply to this message.'
                        : 'Tempero Caraguá - Preservando os saberes da gastronomia caiçara de Caraguatatuba<br>Este é um e-mail automático, não responda a esta mensagem.'}
                </p>
            </div>
        </body>
        </html>
    `

    try {
        const result = await brevo.transactionalEmails.sendTransacEmail({
            sender,
            to: [{ email: toEmail, name: toName }],
            subject,
            htmlContent,
        })
        return { success: true, messageId: result.messageId }
    } catch (error: any) {
        console.error('[Brevo] Erro ao enviar e-mail:', error.response?.body || error.message)
        return { success: false, error: error.response?.body || error.message }
    }
}

export async function sendTwoFactorCode({
    toEmail,
    toName,
    code,
    lang = 'pt',
}: SendTwoFactorCodeProps) {
    const sender = {
        name: process.env.BREVO_SENDER_NAME ?? 'Tempero Caraguá',
        email: process.env.BREVO_SENDER_EMAIL ?? 'noreply@temperocaraqua.com.br',
    }

    const isEnglish = lang === 'en'

    const subject = isEnglish
        ? 'Your verification code - Tempero Caraguá'
        : 'Seu código de verificação - Tempero Caraguá'

    const htmlContent = `
        <!DOCTYPE html>
        <html lang="${isEnglish ? 'en' : 'pt-BR'}">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0;">
            <div style="max-width: 600px; margin: 40px auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px; background-color: #ffffff;">
                <div style="text-align: center; margin-bottom: 24px;">
                    <h1 style="color: #2c5e2e; margin: 0; font-size: 24px;">Tempero Caraguá</h1>
                    <p style="color: #666; font-size: 14px; margin: 4px 0 0;">${isEnglish ? 'Flavors of caiçara gastronomy' : 'Sabores da gastronomia caiçara'}</p>
                </div>

                <h2 style="color: #1f2937; font-size: 20px; margin-bottom: 16px;">${isEnglish ? 'Verification Code' : 'Código de Verificação'}</h2>

                <p style="color: #4b5563; font-size: 16px; margin-bottom: 24px;">
                    Olá, <strong>${toName}</strong>,<br><br>
                    ${isEnglish
                        ? 'Here is your verification code for two-factor authentication:'
                        : 'Aqui está o seu código de verificação para autenticação de dois fatores:'}
                </p>

                <div style="text-align: center; margin: 32px 0;">
                    <div style="background-color: #f3f4f6; color: #111827; padding: 20px 40px; border-radius: 8px; font-size: 32px; font-weight: bold; letter-spacing: 8px; display: inline-block; border: 2px dashed #d1d5db;">
                        ${code}
                    </div>
                </div>

                <p style="color: #4b5563; font-size: 14px; margin-bottom: 8px;">
                    ${isEnglish ? 'This code is valid for only <strong>10 minutes</strong>.' : 'Este código é válido por apenas <strong>10 minutos</strong>.'}
                </p>
                <p style="color: #4b5563; font-size: 14px; margin-bottom: 24px;">
                    ${isEnglish ? 'If you did not request this code, ignore this email.' : 'Se você não solicitou este código, ignore este e-mail.'}
                </p>

                <hr style="border: 0; border-top: 1px solid #e5e7eb; margin: 24px 0;">

                <p style="color: #9ca3af; font-size: 12px; text-align: center;">
                    ${isEnglish
                        ? 'Tempero Caraguá - Preserving the knowledge of caiçara gastronomy from Caraguatatuba<br>This is an automated email, do not reply to this message.'
                        : 'Tempero Caraguá - Preservando os saberes da gastronomia caiçara de Caraguatatuba<br>Este é um e-mail automático, não responda a esta mensagem.'}
                </p>
            </div>
        </body>
        </html>
    `

    try {
        const result = await brevo.transactionalEmails.sendTransacEmail({
            sender,
            to: [{ email: toEmail, name: toName }],
            subject,
            htmlContent,
        })
        return { success: true, messageId: result.messageId }
    } catch (error: any) {
        console.error('[Brevo] Erro ao enviar código 2FA:', error.response?.body || error.message)
        return { success: false, error: error.response?.body || error.message }
    }
}
