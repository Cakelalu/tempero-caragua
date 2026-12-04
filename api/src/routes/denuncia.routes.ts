import { Router } from 'express'
import * as denunciaController from '../controllers/denuncia.controller'
import { auth } from '../middlewares/auth'

export const denunciaRoutes = Router()

// Qualquer usuário autenticado pode registrar uma denúncia
denunciaRoutes.post('/', auth, denunciaController.createDenuncia)
