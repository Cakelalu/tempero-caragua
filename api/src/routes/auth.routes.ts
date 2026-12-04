import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import * as authController from '../controllers/auth.controller'
// import { privateRoute } from '../middlewares/private-route.ts'

export const authRoutes = Router()

// Rate limiting específico para login com Google (protege contra abuso de verificação externa)
const googleLoginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 10, // 10 tentativas por IP por janela
    message: { error: 'Muitas tentativas de login com Google. Tente novamente mais tarde.' },
    standardHeaders: true,
    legacyHeaders: false,
})

// Rate limiting para cadastro (protege contra spam de contas e brute force de email)
const signupLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 5, // 5 cadastros por IP por janela
    message: { error: 'Muitas tentativas de cadastro. Tente novamente mais tarde.' },
    standardHeaders: true,
    legacyHeaders: false,
})

// Rate limiting para solicitação de redefinição de senha (protege contra email bombing)
const forgotPasswordLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 3, // 3 solicitações por IP por janela
    message: { error: 'Muitas solicitações de redefinição de senha. Tente novamente mais tarde.' },
    standardHeaders: true,
    legacyHeaders: false,
})

// Rate limiting para redefinição de senha (protege contra brute force de token)
const resetPasswordLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 5, // 5 tentativas por IP por janela
    message: { error: 'Muitas tentativas de redefinição de senha. Tente novamente mais tarde.' },
    standardHeaders: true,
    legacyHeaders: false,
})

authRoutes.post('/signin', authController.signIn)
authRoutes.post('/google', googleLoginLimiter, authController.googleSignIn)
authRoutes.post('/signup', signupLimiter, authController.signUp)
authRoutes.post('/validate', authController.validate)
authRoutes.post('/logout', authController.logout)
authRoutes.post('/forgot-password', forgotPasswordLimiter, authController.forgotPassword)
authRoutes.post('/reset-password', resetPasswordLimiter, authController.resetPassword)
// authRoutes.post('/refresh', authController.refreshToken)
authRoutes.get('/verifyToken', authController.verifyToken)