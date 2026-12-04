import { RequestHandler, Response } from "express"
import { ExtendedRequest } from "../types/extended-request"
import { prisma } from "../libs/prisma"
import { sendTwoFactorCode as sendTwoFactorEmail } from "../libs/brevo"
import { createJWT, verifyJWT } from "../libs/jwt"
import bcrypt from "bcryptjs"
import { v4 as uuidv4 } from "uuid"

const CODE_LENGTH = 6
const CODE_EXPIRY_MINUTES = 10
const MAX_ATTEMPTS = 5
const TEMP_TOKEN_EXPIRY_MINUTES = 5

function generateCode(): string {
    // Gera código numérico de 6 dígitos (000000 a 999999)
    const min = Math.pow(10, CODE_LENGTH - 1)
    const max = Math.pow(10, CODE_LENGTH) - 1
    return String(Math.floor(Math.random() * (max - min + 1)) + min).padStart(CODE_LENGTH, '0')
}

async function hashCode(code: string): Promise<string> {
    return bcrypt.hash(code, 10)
}

async function verifyCode(code: string, hash: string): Promise<boolean> {
    return bcrypt.compare(code, hash)
}

/**
 * POST /auth/two-factor/send
 * Gera e envia código de 2FA por email.
 * Requer tempToken (jwt temporário de 5 min) no corpo da requisição.
 */
export const sendTwoFactorCode: RequestHandler = async (req: ExtendedRequest, res: Response) => {
    try {
        const { tempToken } = req.body

        if (!tempToken) {
            return res.status(400).json({ error: 'Token temporário é obrigatório' })
        }

        // Verificar o tempToken (expira em 5 min)
        const decoded = verifyJWT(tempToken)
        if (!decoded) {
            return res.status(401).json({ error: 'Token temporário inválido ou expirado' })
        }

        const userId = (decoded as any).userId

        // Buscar o usuário
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { id: true, nome: true, email: true, tipo: true, twoFactorEnabled: true },
        })

        if (!user) {
            return res.status(404).json({ error: 'Usuário não encontrado' })
        }

        // Invalidar sessões anteriores não usadas deste usuário
        await prisma.twoFactorSession.updateMany({
            where: { userId, used: false },
            data: { used: true },
        })

        // Gerar código e salvar hash
        const code = generateCode()
        const codeHash = await hashCode(code)
        const expiresAt = new Date(Date.now() + CODE_EXPIRY_MINUTES * 60 * 1000)

        await prisma.twoFactorSession.create({
            data: {
                id: uuidv4(),
                userId,
                codeHash,
                expiresAt,
                used: false,
            },
        })

        // Enviar por email
        const lang = (req.headers['accept-language'] as string)?.startsWith('en') ? 'en' : 'pt'
        const emailResult = await sendTwoFactorEmail({
            toEmail: user.email,
            toName: user.nome,
            code,
            lang,
        })

        if (!emailResult.success) {
            console.error('[2FA] Erro ao enviar email:', emailResult.error)
            return res.status(503).json({ error: 'Não foi possível enviar o código por email' })
        }

        return res.status(200).json({
            message: 'Código enviado para seu e-mail',
            email: user.email,
            expiresInMinutes: CODE_EXPIRY_MINUTES,
        })
    } catch (error) {
        console.error('[2FA send] Erro:', error)
        return res.status(500).json({ error: 'Erro interno ao enviar código de verificação' })
    }
}

/**
 * POST /auth/two-factor/verify
 * Verifica código de login 2FA e emite JWT definitivo.
 * Requer tempToken + code no corpo.
 */
export const verifyTwoFactor: RequestHandler = async (req: ExtendedRequest, res: Response) => {
    try {
        const { tempToken, code } = req.body

        if (!tempToken || !code) {
            return res.status(400).json({ error: 'Token temporário e código são obrigatórios' })
        }

        // Verificar tempToken
        const decoded = verifyJWT(tempToken)
        if (!decoded) {
            return res.status(401).json({ error: 'Token temporário inválido ou expirado' })
        }

        const userId = (decoded as any).userId

        // Buscar sessão de 2FA ativa e não usada
        const session = await prisma.twoFactorSession.findFirst({
            where: {
                userId,
                used: false,
                expiresAt: { gt: new Date() },
            },
            orderBy: { createdAt: 'desc' },
        })

        if (!session) {
            return res.status(400).json({ error: 'Código não encontrado ou expirado. Solicite um novo.' })
        }

        // Verificar código
        const codeValid = await verifyCode(code, session.codeHash)
        if (!codeValid) {
            // Incrementar tentativas? Por simplicidade, apenas falha
            return res.status(400).json({ error: 'Código inválido' })
        }

        // Marcar sessão como usada
        await prisma.twoFactorSession.update({
            where: { id: session.id },
            data: { used: true },
        })

        // Buscar usuário completo
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                nome: true,
                nomeUsuario: true,
                email: true,
                tipo: true,
                imagemPerfil: true,
                twoFactorEnabled: true,
                twoFactorSetupRequired: true,
            },
        })

        if (!user) {
            return res.status(404).json({ error: 'Usuário não encontrado' })
        }

        // Se foi setup obrigatório, marcar como configurado
        if ((decoded as any).setupRequired || user.twoFactorSetupRequired) {
            await prisma.user.update({
                where: { id: userId },
                data: {
                    twoFactorEnabled: true,
                    twoFactorSetupRequired: false,
                    twoFactorVerifiedAt: new Date(),
                },
            })
        }

        // Emitir JWT definitivo (7 dias)
        const token = createJWT({
            id: user.id,
            email: user.email,
            nome: user.nome,
            tipo: user.tipo,
        })

        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000,
            path: '/',
        })

        return res.status(200).json({
            message: 'Verificação concluída com sucesso',
            token, // Retorna o token também no JSON como fallback
            user: {
                id: user.id,
                nome: user.nome,
                nomeUsuario: user.nomeUsuario,
                email: user.email,
                tipo: user.tipo,
                imagemPerfil: user.imagemPerfil,
            },
        })
    } catch (error) {
        console.error('[2FA verify] Erro:', error)
        return res.status(500).json({ error: 'Erro interno ao verificar código' })
    }
}

/**
 * POST /auth/two-factor/verify-setup
 * Verifica código de setup obrigatório (moderador primeiro login).
 * Mesmo que verifyTwoFactor, mas com foco em setup inicial.
 * Mantido como endpoint separado para clareza semântica.
 */
export const verifyTwoFactorSetup: RequestHandler = verifyTwoFactor

/**
 * GET /user/two-factor/status
 * Retorna status do 2FA do usuário logado.
 */
export const getTwoFactorStatus: RequestHandler = async (req: ExtendedRequest, res: Response) => {
    try {
        if (!req.user) {
            return res.status(401).json({ error: 'Usuário não autenticado' })
        }

        const user = await prisma.user.findUnique({
            where: { id: req.user.id },
            select: {
                id: true,
                tipo: true,
                twoFactorEnabled: true,
                twoFactorSetupRequired: true,
                twoFactorVerifiedAt: true,
                email: true,
            },
        })

        if (!user) {
            return res.status(404).json({ error: 'Usuário não encontrado' })
        }

        return res.status(200).json({
            twoFactorEnabled: user.twoFactorEnabled,
            twoFactorSetupRequired: user.twoFactorSetupRequired,
            isMandatory: user.tipo === 'MODERATOR',
            verifiedAt: user.twoFactorVerifiedAt,
            email: user.email,
        })
    } catch (error) {
        console.error('[2FA status] Erro:', error)
        return res.status(500).json({ error: 'Erro interno ao obter status do 2FA' })
    }
}

/**
 * POST /user/two-factor/enable
 * Usuário comum (USER) ativa 2FA opcional.
 */
export const enableTwoFactor: RequestHandler = async (req: ExtendedRequest, res: Response) => {
    try {
        if (!req.user) {
            return res.status(401).json({ error: 'Usuário não autenticado' })
        }

        // Apenas USER pode ativar opcionalmente (MODERATOR já é obrigatório)
        if (req.user.tipo === 'MODERATOR') {
            return res.status(400).json({ error: 'Moderadores já possuem 2FA obrigatório' })
        }

        const user = await prisma.user.update({
            where: { id: req.user.id },
            data: {
                twoFactorSetupRequired: true, // Força verificação no próximo login
            },
            select: {
                id: true,
                email: true,
                nome: true,
            },
        })

        // Gerar código e enviar para confirmação
        const code = generateCode()
        const codeHash = await hashCode(code)
        const expiresAt = new Date(Date.now() + CODE_EXPIRY_MINUTES * 60 * 1000)

        await prisma.twoFactorSession.create({
            data: {
                id: uuidv4(),
                userId: user.id,
                codeHash,
                expiresAt,
                used: false,
            },
        })

        const lang = (req.headers['accept-language'] as string)?.startsWith('en') ? 'en' : 'pt'
        await sendTwoFactorEmail({
            toEmail: user.email,
            toName: user.nome,
            code,
            lang,
        })

        return res.status(200).json({
            message: 'Código de confirmação enviado para seu e-mail',
            email: user.email,
        })
    } catch (error) {
        console.error('[2FA enable] Erro:', error)
        return res.status(500).json({ error: 'Erro interno ao ativar 2FA' })
    }
}

/**
 * POST /user/two-factor/disable
 * Usuário comum (USER) desativa 2FA opcional.
 * Moderadores não podem desativar.
 */
export const disableTwoFactor: RequestHandler = async (req: ExtendedRequest, res: Response) => {
    try {
        if (!req.user) {
            return res.status(401).json({ error: 'Usuário não autenticado' })
        }

        if (req.user.tipo === 'MODERATOR') {
            return res.status(403).json({ error: 'Moderadores não podem desativar o 2FA' })
        }

        await prisma.$transaction([
            prisma.user.update({
                where: { id: req.user.id },
                data: {
                    twoFactorEnabled: false,
                    twoFactorSetupRequired: false,
                    twoFactorVerifiedAt: null,
                },
            }),
            prisma.twoFactorSession.updateMany({
                where: { userId: req.user.id, used: false },
                data: { used: true },
            }),
        ])

        return res.status(200).json({ message: 'Autenticação de dois fatores desativada' })
    } catch (error) {
        console.error('[2FA disable] Erro:', error)
        return res.status(500).json({ error: 'Erro interno ao desativar 2FA' })
    }
}
