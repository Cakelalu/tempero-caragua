import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import * as twoFactorController from '../controllers/twoFactor.controller'
import { auth } from '../middlewares/auth'

export const twoFactorRoutes = Router()

// Rate limiting para envio de código (1 por minuto por IP)
const sendLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 1,
    message: { error: 'Aguarde antes de solicitar um novo código.' },
    standardHeaders: true,
    legacyHeaders: false,
})

// Rate limiting para verificação de código (5 por minuto por IP)
const verifyLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 5,
    message: { error: 'Muitas tentativas. Tente novamente mais tarde.' },
    standardHeaders: true,
    legacyHeaders: false,
})

// Rotas públicas (requerem tempToken obtido no login)
twoFactorRoutes.post('/send', sendLimiter, twoFactorController.sendTwoFactorCode)
twoFactorRoutes.post('/verify', verifyLimiter, twoFactorController.verifyTwoFactor)
twoFactorRoutes.post('/verify-setup', verifyLimiter, twoFactorController.verifyTwoFactorSetup)

// Rotas autenticadas
twoFactorRoutes.get('/status', auth, twoFactorController.getTwoFactorStatus)
twoFactorRoutes.post('/enable', auth, twoFactorController.enableTwoFactor)
twoFactorRoutes.post('/disable', auth, twoFactorController.disableTwoFactor)
