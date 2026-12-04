import { Router } from 'express'
import * as moderadorController from '../controllers/moderador.controller'
import { auth } from '../middlewares/auth'

export const moderadorRoutes = Router()

// Middleware: verifica se o usuário é MODERATOR
const moderadorOnly = async (req: any, res: any, next: any) => {
    try {
        if (!req.user || req.user.tipo !== 'MODERATOR') {
            return res.status(403).json({ error: 'Acesso restrito a moderadores' })
        }
        next()
    } catch {
        return res.status(500).json({ error: 'Erro ao verificar permissão de moderador' })
    }
}

// Relatórios
moderadorRoutes.get('/posts-mais-curtidos', auth, moderadorOnly, moderadorController.getPostsMaisCurtidos)
moderadorRoutes.get('/usuarios-mais-postagens', auth, moderadorOnly, moderadorController.getUsuariosMaisPostagens)
moderadorRoutes.get('/ultimos-usuarios', auth, moderadorOnly, moderadorController.getUltimosUsuarios)
moderadorRoutes.get('/historico-banimentos', auth, moderadorOnly, moderadorController.getHistoricoBanimentos)

// Banimentos
moderadorRoutes.post('/desbanir/:id', auth, moderadorOnly, moderadorController.desbanirUsuario)
moderadorRoutes.post('/banir/:id', auth, moderadorOnly, moderadorController.banirUsuario)

// Festivais
moderadorRoutes.post('/festival', auth, moderadorOnly, moderadorController.adicionarFestival)
moderadorRoutes.get('/festivais', auth, moderadorOnly, moderadorController.getFestivais)
moderadorRoutes.post('/festival/:id/posts', auth, moderadorOnly, moderadorController.adicionarPostAoFestival)
moderadorRoutes.delete('/festival/:id/posts/:postSlug', auth, moderadorOnly, moderadorController.removerPostDoFestival)

// Denúncias
moderadorRoutes.get('/denuncias', auth, moderadorOnly, moderadorController.getDenuncias)
moderadorRoutes.post('/denuncias/:id/resolver', auth, moderadorOnly, moderadorController.resolverDenuncia)

// Requisições de post para festival (usuários solicitando inclusão)
moderadorRoutes.get('/festival-requests', auth, moderadorOnly, moderadorController.getFestivalRequests)
moderadorRoutes.post('/festival-requests/:id/aprovar', auth, moderadorOnly, moderadorController.aprovarFestivalRequest)
moderadorRoutes.post('/festival-requests/:id/rejeitar', auth, moderadorOnly, moderadorController.rejeitarFestivalRequest)

// Gerenciamento de moderadores pendentes (segunda etapa de validação)
moderadorRoutes.get('/moderadores-pendentes', auth, moderadorOnly, moderadorController.getModeradoresPendentes)
moderadorRoutes.post('/moderadores/:id/aprovar', auth, moderadorOnly, moderadorController.aprovarModerador)
moderadorRoutes.post('/moderadores/:id/rejeitar', auth, moderadorOnly, moderadorController.rejeitarModerador)
