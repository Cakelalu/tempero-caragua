import { RequestHandler, Response } from "express"
import { ExtendedRequest } from '../types/extended-request'
import { prisma } from '../libs/prisma'

// GET /moderador/posts-mais-curtidos
export const getPostsMaisCurtidos: RequestHandler = async (req, res) => {
    try {
        const limit = parseInt(req.query.limit as string) || 10

        const posts = await prisma.post.findMany({
            where: { dataDelecao: null },
            include: {
                autor: { select: { id: true, nome: true, nomeUsuario: true } },
                _count: { select: { liked: true } },
            },
            orderBy: { liked: { _count: 'desc' } },
            take: limit,
        })

        const resultado = posts.map((post) => ({
            id: post.id,
            slug: post.slug,
            titulo: post.titulo,
            autorNome: post.autor.nomeUsuario,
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
        const limit = parseInt(req.query.limit as string) || 10

        const usuarios = await prisma.user.findMany({
            include: {
                _count: { select: { post: true } },
            },
            orderBy: { post: { _count: 'desc' } },
            take: limit,
        })

        const resultado = usuarios.map((u) => ({
            id: u.id,
            nome: u.nome,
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
        const limit = parseInt(req.query.limit as string) || 10

        const usuarios = await prisma.user.findMany({
            select: {
                id: true,
                nome: true,
                nomeUsuario: true,
                email: true,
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
        const limit = parseInt(req.query.limit as string) || 10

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
            nomeUsuario: b.usuario.nomeUsuario,
            nome: b.usuario.nome,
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

        const banimento = await prisma.banimento.findUnique({
            where: { id },
            include: { usuario: true },
        })

        if (!banimento) {
            return res.status(404).json({ error: 'Banimento não encontrado' })
        }

        await prisma.banimento.delete({
            where: { id },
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
        const { motivo, dataFim } = req.body

        if (!motivo) {
            return res.status(400).json({ error: 'Motivo é obrigatório' })
        }

        // Verifica se o usuário existe
        const usuario = await prisma.user.findUnique({
            where: { id: usuarioId },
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
            where: { usuarioId },
        })

        // Cria novo banimento
        await prisma.banimento.create({
            data: {
                usuarioId,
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
export const adicionarFestival: RequestHandler = async (req: ExtendedRequest, res: Response) => {
    try {
        const { nome, descricao, dataInicio, dataFim, local, imagem } = req.body

        if (!nome || !dataInicio || !dataFim) {
            return res.status(400).json({ error: 'Nome, data de início e data de fim são obrigatórios' })
        }

        const festival = await prisma.festival.create({
            data: {
                nome,
                descricao,
                dataInicio: new Date(dataInicio),
                dataFim: new Date(dataFim),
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
        const limit = parseInt(req.query.limit as string) || 10
        const status = req.query.status as string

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
        const { status } = req.body

        if (!status || !['PENDENTE', 'REVISADO', 'RESOLVIDO'].includes(status)) {
            return res.status(400).json({ error: 'Status inválido' })
        }

        const denuncia = await prisma.denuncia.update({
            where: { id },
            data: { status },
        })

        return res.json({ data: denuncia })
    } catch (error) {
        console.error('Erro ao resolver denúncia:', error)
        return res.status(500).json({ error: 'Erro ao resolver denúncia' })
    }
}
