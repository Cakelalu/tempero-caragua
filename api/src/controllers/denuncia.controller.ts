import { RequestHandler, Response } from "express"
import { ExtendedRequest } from '../types/extended-request'
import { prisma } from '../libs/prisma'
import { z } from "zod"

const createDenunciaSchema = z.object({
    tipo: z.string().min(1, 'Tipo é obrigatório'),
    alvoId: z.string().min(1, 'Alvo é obrigatório'),
    motivo: z.string().min(1, 'Motivo é obrigatório'),
    descricao: z.string().optional(),
})

/**
 * POST /denuncias
 * Qual usuário autenticado pode denunciar um post/comentário/etc.
 */
export const createDenuncia: RequestHandler = async (req: ExtendedRequest, res: Response) => {
    try {
        if (!req.user) {
            return res.status(401).json({ error: 'Usuário não autenticado' })
        }

        const data = createDenunciaSchema.safeParse(req.body)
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
