import { RequestHandler, Response } from "express"
import { ExtendedRequest } from '../types/extended-request'
import { prisma } from '../libs/prisma'

function toStr(val: unknown): string | undefined {
    if (val === undefined || val === null) return undefined
    if (typeof val === 'string') return val
    if (Array.isArray(val)) return typeof val[0] === 'string' ? val[0] : undefined
    return undefined
}

// GET /moderador/posts-mais-curtidos
export const getPostsMaisCurtidos: RequestHandler = async (req, res) => {
    try {
        const limit = parseInt(toStr(req.query.limit) || "10") || 10

        const posts = await prisma.post.findMany({
            where: { dataDelecao: null },
            include: {
                user: { select: { id: true, nome: true, nomeUsuario: true } },
                _count: { select: { liked: true } },
            },
            orderBy: { liked: { _count: 'desc' } },
            take: limit,
        })

        const resultado = posts.map((post: any) => ({
            id: post.id,
            slug: post.slug,
            titulo: post.titulo,
            autorNome: post.user?.nomeUsuario,
            dataPostagem: post.dataPostagem,
            quantidadeCurtidas: post._count.liked,
        }))

        return res.json({ data: resultado })
    } catch (error) {
        console.error('Erro ao buscar posts mais curtidos:', error)
        return res.status(500).json({ error: 'Erro ao buscar posts mais curtidos' })
    }
}

// GET /moderador/usuarios-mais-postagens
export const getUsuariosMaisPostagens: RequestHandler = async (req, res) => {
    try {
        const limit = parseInt(toStr(req.query.limit) || "10") || 10

        const usuarios = await prisma.user.findMany({
            include: {
                _count: { select: { post: true } },
            },
            orderBy: { post: { _count: 'desc' } },
            take: limit,
        })

        const resultado = usuarios.map((u) => ({
            id: u.id,
            nome: u.nomeUsuario,
            nomeUsuario: u.nomeUsuario,
            createdAt: u.createdAt,
            quantidadePosts: u._count.post,
        }))

        return res.json({ data: resultado })
    } catch (error) {
        console.error('Erro ao buscar usuários com mais postagens:', error)
        return res.status(500).json({ error: 'Erro ao buscar usuários com mais postagens' })
    }
}

// GET /moderador/ultimos-usuarios
export const getUltimosUsuarios: RequestHandler = async (req, res) => {
    try {
        const limit = parseInt(toStr(req.query.limit) || "10") || 10

        const usuarios = await prisma.user.findMany({
            select: {
                id: true,
                nome: true,
                nomeUsuario: true,
                email: true,
                tipo: true,
                createdAt: true,
                updatedAt: true,
            },
            orderBy: { createdAt: 'desc' },
            take: limit,
        })

        return res.json({ data: usuarios })
    } catch (error) {
        console.error('Erro ao buscar últimos usuários:', error)
        return res.status(500).json({ error: 'Erro ao buscar últimos usuários' })
    }
}

// GET /moderador/historico-banimentos
export const getHistoricoBanimentos: RequestHandler = async (req, res) => {
    try {
        const limit = parseInt(toStr(req.query.limit) || "10") || 10

        const banimentos = await prisma.banimento.findMany({
            include: {
                usuario: { select: { id: true, nome: true, nomeUsuario: true, email: true } },
            },
            orderBy: { criadoEm: 'desc' },
            take: limit,
        })

        const resultado = banimentos.map((b) => ({
            id: b.id,
            usuarioId: b.usuarioId,
            nome: b.usuario?.nomeUsuario,
            nomeUsuario: b.usuario?.nomeUsuario,
            banidoEm: b.dataInicio,
            expiresAt: b.dataFim,
            ativo: b.ativo,
            motivo: b.motivo,
        }))

        return res.json({ data: resultado })
    } catch (error) {
        console.error('Erro ao buscar histórico de banimentos:', error)
        return res.status(500).json({ error: 'Erro ao buscar histórico de banimentos' })
    }
}

// POST /moderador/desbanir/:id
export const desbanirUsuario: RequestHandler = async (req, res) => {
    try {
        const { id } = req.params
        const idStr = Array.isArray(id) ? id[0] : id

        // Procura banimento ativo pelo usuário (não pelo ID do banimento)
        const banimento = await prisma.banimento.findFirst({
            where: { usuarioId: idStr, ativo: true },
            include: { usuario: true },
        })

        if (!banimento) {
            return res.status(404).json({ error: 'Banimento não encontrado para este usuário' })
        }

        await prisma.banimento.delete({
            where: { id: banimento.id },
        })

        return res.json({ message: 'Banimento removido com sucesso' })
    } catch (error) {
        console.error('Erro ao desfazer banimento:', error)
        return res.status(500).json({ error: 'Erro ao desfazer banimento' })
    }
}

// POST /moderador/banir/:id
export const banirUsuario: RequestHandler = async (req: ExtendedRequest, res: Response) => {
    try {
        const { id: usuarioId } = req.params
        const idStr = Array.isArray(usuarioId) ? usuarioId[0] : usuarioId
        const { motivo, dataFim } = req.body

        if (!motivo) {
            return res.status(400).json({ error: 'Motivo é obrigatório' })
        }

        // Verifica se o usuário existe
        const usuario = await prisma.user.findUnique({
            where: { id: idStr },
        })

        if (!usuario) {
            return res.status(404).json({ error: 'Usuário não encontrado' })
        }

        // Não permite banir outro moderador
        if (usuario.tipo === 'MODERATOR') {
            return res.status(403).json({ error: 'Não é possível banir um moderador' })
        }

        // Remove banimento existente se houver
        await prisma.banimento.deleteMany({
            where: { usuarioId: idStr },
        })

        // Cria novo banimento
        await prisma.banimento.create({
            data: {
                usuarioId: idStr,
                motivo,
                dataFim: dataFim ? new Date(dataFim) : null,
                ativo: true,
            },
        })

        return res.json({ message: 'Usuário banido com sucesso' })
    } catch (error) {
        console.error('Erro ao banir usuário:', error)
        return res.status(500).json({ error: 'Erro ao banir usuário' })
    }
}

// POST /moderador/festival
export const adicionarFestival: RequestHandler = async (req, res) => {
    try {
        const { nome, descricao, dataInicio, dataFim, local, imagem } = req.body

        if (!nome || !dataInicio) {
            return res.status(400).json({ error: 'Nome e data de início são obrigatórios' })
        }

        const festival = await prisma.festival.create({
            data: {
                nome,
                descricao,
                dataInicio: new Date(dataInicio),
                dataFim: dataFim ? new Date(dataFim) : null,
                local,
                imagem,
            },
        })

        return res.status(201).json({ data: festival })
    } catch (error) {
        console.error('Erro ao adicionar festival:', error)
        return res.status(500).json({ error: 'Erro ao adicionar festival' })
    }
}

// GET /moderador/denuncias
export const getDenuncias: RequestHandler = async (req, res) => {
    try {
        const limit = parseInt(toStr(req.query.limit) || "10") || 10
        const status = toStr(req.query.status)

        const where: any = {}
        if (status) where.status = status

        const denuncias = await prisma.denuncia.findMany({
            where,
            include: {
                usuarioDenunciou: { select: { id: true, nome: true, nomeUsuario: true } },
            },
            orderBy: { criadoEm: 'desc' },
            take: limit,
        })

        return res.json({ data: denuncias })
    } catch (error) {
        console.error('Erro ao buscar denúncias:', error)
        return res.status(500).json({ error: 'Erro ao buscar denúncias' })
    }
}

// POST /moderador/denuncias/:id/resolver
export const resolverDenuncia: RequestHandler = async (req, res) => {
    try {
        const { id } = req.params
        const idStr = Array.isArray(id) ? id[0] : id
        const { status } = req.body

        if (!status || !['PENDENTE', 'REVISADO', 'RESOLVIDO'].includes(status)) {
            return res.status(400).json({ error: 'Status inválido' })
        }

        const denuncia = await prisma.denuncia.update({
            where: { id: idStr },
            data: { status },
        })

        return res.json({ data: denuncia })
    } catch (error: any) {
        if (error.code === 'P2025') {
            return res.status(404).json({ error: 'Denúncia não encontrada' })
        }
        console.error('Erro ao resolver denúncia:', error)
        return res.status(500).json({ error: 'Erro ao resolver denúncia' })
    }
}

// GET /moderador/festivais
export const getFestivais: RequestHandler = async (_req, res) => {
    try {
        const festivais = await prisma.festival.findMany({
            include: {
                posts: {
                    include: {
                        post: {
                            select: {
                                id: true,
                                slug: true,
                                titulo: true,
                            },
                        },
                    },
                },
            },
            orderBy: { criadoEm: 'desc' },
        })

        const resultado = festivais.map((f) => ({
            id: f.id,
            nome: f.nome,
            descricao: f.descricao,
            dataInicio: f.dataInicio,
            dataFim: f.dataFim,
            local: f.local,
            imagem: f.imagem,
            criadoEm: f.criadoEm,
            atualizadoEm: f.atualizadoEm,
            postCount: f.posts?.length || 0,
            posts: f.posts?.map((fp) => fp.post) || [],
        }))

        return res.json({ data: resultado })
    } catch (error) {
        console.error('Erro ao buscar festivais:', error)
        return res.status(500).json({ error: 'Erro ao buscar festivais' })
    }
}

// POST /moderador/festival/:id/posts
export const adicionarPostAoFestival: RequestHandler = async (req, res) => {
    try {
        const { id } = req.params
        const festivalId = Array.isArray(id) ? id[0] : id
        const { postSlug } = req.body

        if (!postSlug) {
            return res.status(400).json({ error: 'postSlug é obrigatório' })
        }

        // Verifica se o festival existe
        const festival = await prisma.festival.findUnique({
            where: { id: festivalId },
        })

        if (!festival) {
            return res.status(404).json({ error: 'Festival não encontrado' })
        }

        // Verifica se o post existe
        const post = await prisma.post.findUnique({
            where: { slug: postSlug },
        })

        if (!post) {
            return res.status(404).json({ error: 'Post não encontrado' })
        }

        const festivalPost = await prisma.festivalPost.create({
            data: {
                festivalId,
                postSlug,
            },
        })

        return res.status(201).json({ data: festivalPost })
    } catch (error: any) {
        if (error.code === 'P2002') {
            return res.status(409).json({ error: 'Este post já está associado a este festival' })
        }
        console.error('Erro ao adicionar post ao festival:', error)
        return res.status(500).json({ error: 'Erro ao adicionar post ao festival' })
    }
}

// DELETE /moderador/festival/:id/posts/:postSlug
export const removerPostDoFestival: RequestHandler = async (req, res) => {
    try {
        const { id, postSlug } = req.params
        const festivalId = Array.isArray(id) ? id[0] : id
        const postSlugStr = Array.isArray(postSlug) ? postSlug[0] : postSlug

        const festivalPost = await prisma.festivalPost.delete({
            where: {
                festivalId_postSlug: { festivalId, postSlug: postSlugStr },
            },
        })

        return res.json({ data: festivalPost })
    } catch (error: any) {
        if (error.code === 'P2025') {
            return res.status(404).json({ error: 'Post não encontrado neste festival' })
        }
        console.error('Erro ao remover post do festival:', error)
        return res.status(500).json({ error: 'Erro ao remover post do festival' })
    }
}

// GET /moderador/festival-requests - lista todas as requisições de post para festival
export const getFestivalRequests: RequestHandler = async (_req, res) => {
    try {
        const requests = await prisma.festivalPostRequest.findMany({
            include: {
                post: { select: { id: true, slug: true, titulo: true } },
                festival: { select: { id: true, nome: true } },
                solicitante: { select: { id: true, nome: true, nomeUsuario: true, email: true } },
            },
            orderBy: { criadoEm: 'desc' },
        })

        return res.json({ data: requests })
    } catch (error) {
        console.error('Erro ao buscar requisições de festival:', error)
        return res.status(500).json({ error: 'Erro ao buscar requisições de festival' })
    }
}

// POST /moderador/festival-requests/:id/aprovar
export const aprovarFestivalRequest: RequestHandler = async (req, res) => {
    try {
        const { id } = req.params
        const idStr = Array.isArray(id) ? id[0] : id

        const request = await prisma.festivalPostRequest.findUnique({
            where: { id: idStr },
            include: { festival: true },
        })

        if (!request) {
            return res.status(404).json({ error: 'Requisição não encontrada' })
        }

        if (request.status !== 'PENDENTE') {
            return res.status(400).json({ error: 'Requisição já foi processada' })
        }

        // Atualiza status para ACEITO
        await prisma.festivalPostRequest.update({
            where: { id: idStr },
            data: { status: 'ACEITO' },
        })

        // Cria o vínculo entre festival e post
        const existente = await prisma.festivalPost.findFirst({
            where: {
                festivalId: request.festivalId,
                postSlug: request.postSlug,
            },
        })

        if (!existente) {
            await prisma.festivalPost.create({
                data: {
                    festivalId: request.festivalId,
                    postSlug: request.postSlug,
                },
            })
        }

        return res.json({ message: 'Requisição aprovada com sucesso' })
    } catch (error) {
        console.error('Erro ao aprovar requisição de festival:', error)
        return res.status(500).json({ error: 'Erro ao aprovar requisição de festival' })
    }
}

// POST /moderador/festival-requests/:id/rejeitar
export const rejeitarFestivalRequest: RequestHandler = async (req, res) => {
    try {
        const { id } = req.params
        const idStr = Array.isArray(id) ? id[0] : id

        const request = await prisma.festivalPostRequest.findUnique({
            where: { id: idStr },
        })

        if (!request) {
            return res.status(404).json({ error: 'Requisição não encontrada' })
        }

        if (request.status !== 'PENDENTE') {
            return res.status(400).json({ error: 'Requisição já foi processada' })
        }

        await prisma.festivalPostRequest.update({
            where: { id: idStr },
            data: { status: 'REJEITADO' },
        })

        return res.json({ message: 'Requisição rejeitada' })
    } catch (error) {
        console.error('Erro ao rejeitar requisição de festival:', error)
        return res.status(500).json({ error: 'Erro ao rejeitar requisição de festival' })
    }
}

// GET /moderador/moderadores-pendentes - lista moderadores não aprovados
export const getModeradoresPendentes: RequestHandler = async (_req, res) => {
    try {
        const moderadores = await prisma.user.findMany({
            where: {
                tipo: 'MODERATOR',
                aprovado: false,
            },
            select: {
                id: true,
                nome: true,
                nomeUsuario: true,
                email: true,
                createdAt: true,
                emailVerificado: true,
            },
            orderBy: { createdAt: 'asc' },
        })

        return res.json({ data: moderadores })
    } catch (error) {
        console.error('Erro ao buscar moderadores pendentes:', error)
        return res.status(500).json({ error: 'Erro ao buscar moderadores pendentes' })
    }
}

// POST /moderador/moderadores/:id/aprovar - aprova um moderador pendente
export const aprovarModerador: RequestHandler = async (req, res) => {
    try {
        const { id } = req.params
        const idStr = Array.isArray(id) ? id[0] : id

        const usuario = await prisma.user.findUnique({
            where: { id: idStr },
        })

        if (!usuario) {
            return res.status(404).json({ error: 'Usuário não encontrado' })
        }

        if (usuario.tipo !== 'MODERATOR') {
            return res.status(400).json({ error: 'Este usuário não é um moderador' })
        }

        if ((usuario as any).aprovado) {
            return res.status(400).json({ error: 'Este moderador já está aprovado' })
        }

        await (prisma as any).user.update({
            where: { id: idStr },
            data: { aprovado: true },
        })

        return res.json({ message: 'Moderador aprovado com sucesso' })
    } catch (error) {
        console.error('Erro ao aprovar moderador:', error)
        return res.status(500).json({ error: 'Erro ao aprovar moderador' })
    }
}

// POST /moderador/moderadores/:id/rejeitar - rejeita um moderador pendente (volta para usuário comum)
export const rejeitarModerador: RequestHandler = async (req, res) => {
    try {
        const { id } = req.params
        const idStr = Array.isArray(id) ? id[0] : id

        const usuario = await prisma.user.findUnique({
            where: { id: idStr },
        })

        if (!usuario) {
            return res.status(404).json({ error: 'Usuário não encontrado' })
        }

        if (usuario.tipo !== 'MODERATOR') {
            return res.status(400).json({ error: 'Este usuário não é um moderador' })
        }

        if ((usuario as any).aprovado) {
            return res.status(400).json({ error: 'Este moderador já está aprovado' })
        }

        // Volta para usuário comum
        await (prisma as any).user.update({
            where: { id: idStr },
            data: { tipo: 'USER', aprovado: true },
        })

        return res.json({ message: 'Moderador rejeitado. Usuário rebaixado para comum.' })
    } catch (error) {
        console.error('Erro ao rejeitar moderador:', error)
        return res.status(500).json({ error: 'Erro ao rejeitar moderador' })
    }
}
