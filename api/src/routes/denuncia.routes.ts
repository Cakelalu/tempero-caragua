import { Router } from 'express'
import * as denunciaController from '../controllers/denuncia.controller'
import { auth } from '../middlewares/auth'

export const denunciaRoutes = Router()

// Qualquer usuário autenticado pode registrar uma denúncia
denunciaRoutes.post('/', auth, denunciaController.createDenuncia)

// Rotas de moderador são montadas separadamente em server.ts com prefixo /moderador
