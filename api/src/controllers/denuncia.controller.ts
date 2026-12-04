import { RequestHandler, Response } from "express"
import { ExtendedRequest } from '../types/extended-request'
import { prisma } from '../libs/prisma'
import { z } from "zod"

/**
 * POST /denuncias
 * Qual usuário autenticado pode denunciar um post/comentário/etc.
 */
export const createDenuncia: RequestHandler = async (req: ExtendedRequest, res: Response) => {
    try {
        if (!req.user) {
            return res.status(401).json({ error: 'Usuário não autenticado' })
        }

        const schema = z.object({
            tipo: z.string().min(1, 'Tipo é obrigatório'),
            alvoId: z.string().min(1, 'Alvo é obrigatório'),
            motivo: z.string().min(1, 'Motivo é obrigatório'),
            descricao: z.string().optional(),
        })

        const data = schema.safeParse(req.body)
        if (!data.success) {
            return res.status(400).json({ error: data.error.flatten().fieldErrors })
        }

        const denuncia = await prisma.denuncia.create({
            data: {
                tipo: data.data.tipo,
                alvoId: data.data.alvoId,
                motivo: data.data.motivo,
                descricao: data.data.descricao,
                usuarioDenunciouId: req.user.id,
            },
            include: {
                usuarioDenunciou: { select: { id: true, nome: true, nomeUsuario: true } },
            },
        })

        return res.status(201).json({
            message: 'Denúncia registrada com sucesso',
            data: denuncia,
        })
    } catch (error) {
        console.error('[Create Denuncia] Erro:', error)
        return res.status(500).json({ error: 'Erro interno ao registrar denúncia' })
    }
}

/**
 * GET /moderador/denuncias
 * Moderador lista todas as denúncias (com filtro opcional por status)
 */
export const getDenuncias: RequestHandler = async (req, res) => {
    try {
        const limit = parseInt((req.query.limit as string) || "10") || 10
        const status = (req.query.status as string) || undefined

        const where: any = {}
        if (status) where.status = status

        const denuncias = await prisma.denuncia.findMany({
            where,
            include: {
                usuarioDenunciou: { select: { id: true, nome: true, nomeUsuario: true, email: true } },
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

/**
 * POST /moderador/denuncias/:id/resolver
 * Moderador altera o status de uma denúncia
 */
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
            include: {
                usuarioDenunciou: { select: { id: true, nome: true, nomeUsuario: true, email: true } },
            },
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
