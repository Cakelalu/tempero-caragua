import { RequestHandler } from "express"
import { ExtendedRequest } from "../types/extended-request"

/**
 * Middleware que bloqueia acesso se o usuário for moderador
 * e ainda não configurou o 2FA obrigatório.
 *
 * Deve ser aplicado APÓS o middleware `auth` (que injeta req.user).
 */
export const twoFactorRequired: RequestHandler = (
    req: ExtendedRequest,
    res,
    next
) => {
    const user = req.user

    if (!user) {
        return res.status(401).json({ error: 'Usuário não autenticado' })
    }

    // Se é moderador e ainda não configurou 2FA, bloqueia
    if (user.tipo === 'MODERATOR' && user.twoFactorSetupRequired) {
        return res.status(403).json({
            error: 'Configuração de autenticação de dois fatores é obrigatória para moderadores',
            code: 'TWO_FACTOR_SETUP_REQUIRED',
            redirect: '/verificar-2fa?setup=true',
        })
    }

    next()
}
