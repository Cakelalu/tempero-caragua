import type { RequestHandler } from "express"
import { prisma } from "../libs/prisma"

export const getPost: RequestHandler = async (req: any, res: any) => {
    const { slug } = req.params
    if (!slug) {
        return res.status(400).json({ error: 'Um slug é requerido' })
    }

    const post = await prisma.post.findUnique({
        where: { slug, dataDelecao: null },
        include: {
            user: {
                select: {
                    nomeUsuario: true,
                    imagemPerfil: true,
                    nome: true,
                }
            },
            tagged: {
                select: {
                    tagNome: true,
                }
            },
            _count: {
                select: { liked: true, comentario: true, favorited: true }
            }
        }
    })
    if (!post) {
        return res.status(404).json({ error: 'Postagem não encontrada' })
    }

    let userLiked = false
    let userFavorited = false
    if (req.user) {
        const alreadyLiked = await prisma.liked.findFirst({
            where: { userId: req.user.id, postSlug: slug }
        })
        const alreadyFavorited = await prisma.favorited.findFirst({
            where: { userId: req.user.id, postSlug: slug }
        })
        userLiked = !!alreadyLiked
        userFavorited = !!alreadyFavorited
    }

    res.setHeader('Cache-Control', 'private, max-age=0, must-revalidate')
    res.status(200).json({ post: { ...post, userLiked, userFavorited } })
}

export const getPostWithTags: RequestHandler = async (req: any, res) => {
    if (!req.user) return

    const { tags } = req.query
    if (!tags || typeof tags !== 'string') {
        return res.status(400).json({ error: 'Tags são requeridas' })
    }
    const tagsArray = tags.split(',').map(tag => tag.trim())
    const posts = await prisma.tagged.findMany({
        where: {
            tagNome: {
                in: tagsArray
            }
        }
    })
    res.status(200).json({ posts })
}

export const getPostsFeed: RequestHandler = async (req: any, res) => {
    try {
        const [recentes, populares, seguindo] = await Promise.all([
            prisma.post.findMany({
                include: {
                    user: {
                        select: {
                            nomeUsuario: true,
                            imagemPerfil: true,
                        }
                    },
                    _count: {
                        select: { liked: true }
                    }
                },
                orderBy: { dataPostagem: 'desc' },
                take: 12
            }),
            prisma.post.findMany({
                include: {
                    user: {
                        select: {
                            nomeUsuario: true,
                            imagemPerfil: true,
                        }
                    },
                    _count: {
                        select: { liked: true }
                    }
                },
                orderBy: {
                    liked: { _count: 'desc' }
                },
                take: 12
            }),
            (async () => {
                if (!req.user) return [];
                const follows = await prisma.followed.findMany({
                    where: { seguidorId: (req as any).user.id },
                    select: { perfilId: true }
                });
                const perfilIds = follows.map(f => f.perfilId);
                if (perfilIds.length === 0) return [];
                return prisma.post.findMany({
                    where: { autorId: { in: perfilIds } },
                    include: {
                        user: {
                            select: {
                                nomeUsuario: true,
                                imagemPerfil: true,
                            }
                        },
                        _count: {
                            select: { liked: true }
                        }
                    },
                    orderBy: { dataPostagem: 'desc' },
                    take: 12
                });
            })()
        ]);

        res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=120')
        return res.status(200).json({ recentes, populares, seguindo });
    } catch (_error) {
        return res.status(500).json({ error: 'Erro ao buscar feed de postagens' });
    }
}

export const getPosts: RequestHandler = async (req: any, res) => {
    try {
        res.setHeader('Cache-Control', 'public, max-age=30, stale-while-revalidate=60')
        const { query } = req.query;
        const pageQuery = typeof req.query.page === 'string' ? req.query.page : undefined;
        const page = pageQuery ? parseInt(pageQuery, 10) : 1;
        const limit = req.query.limit ? parseInt(String(req.query.limit), 10) : 12;
        const skip = (page - 1) * limit;

        if (query) {
            const posts = await prisma.post.findMany({
                where: {
                    titulo: {
                        contains: query as string,
                    },
                },
                include: {
                    user: {
                        select: {
                            nomeUsuario: true,
                            imagemPerfil: true,
                        }
                    },
                    _count: {
                        select: { liked: true }
                    }
                },
                orderBy: { dataPostagem: 'desc' },
                take: limit,
                skip: skip
            });
            return res.status(200).json(posts);
        }

        const following = req.query.following === 'true';
        const sort = req.query.sort;

        if (following) {
            if (!req.user) {
                return res.status(401).json({ error: 'Usuário não autenticado' });
            }
            const follows = await prisma.followed.findMany({
                where: { seguidorId: (req as any).user.id },
                select: { perfilId: true }
            });
            const perfilIds = follows.map(f => f.perfilId);
            if (perfilIds.length === 0) {
                return res.status(200).json([]);
            }
            const posts = await prisma.post.findMany({
                where: { autorId: { in: perfilIds } },
                include: {
                    user: {
                        select: {
                            nomeUsuario: true,
                            imagemPerfil: true,
                        }
                    },
                    _count: {
                        select: { liked: true }
                    }
                },
                orderBy: { dataPostagem: 'desc' },
                take: limit,
                skip: skip
            });
            return res.status(200).json(posts);
        }

        if (sort === 'popular') {
            const posts = await prisma.post.findMany({
                include: {
                    user: {
                        select: {
                            nomeUsuario: true,
                            imagemPerfil: true,
                        }
                    },
                    _count: {
                        select: { liked: true }
                    }
                },
                orderBy: {
                    liked: { _count: 'desc' }
                },
                take: limit,
                skip: skip
            });
            return res.status(200).json(posts);
        }

        const posts = await prisma.post.findMany({
            include: {
                user: {
                    select: {
                        nomeUsuario: true,
                        imagemPerfil: true,
                    }
                },
                _count: {
                    select: { liked: true }
                }
            },
            orderBy: { dataPostagem: 'desc' },
            take: limit,
            skip: skip
        });
        return res.status(200).json(posts);
    } catch (_error) {
        return res.status(500).json({ error: 'Erro ao buscar postagens' });
    }
}

// GET /festivais - lista todos os festivais públicos
export const getFestivais = async (_req: any, res: any) => {
    try {
        const festivais = await prisma.festival.findMany({
            include: {
                festivalPost: {
                    include: {
                        post: {
                            select: {
                                id: true,
                                slug: true,
                                titulo: true,
                                imagens: true,
                                dataPostagem: true,
                                autorId: true,
                            },
                        },
                    },
                },
            },
            orderBy: { criadoEm: 'desc' },
        })

        const resultado = festivais.map((f: any) => ({
            id: f.id,
            nome: f.nome,
            descricao: f.descricao,
            local: f.local,
            imagem: f.imagem,
            criadoEm: f.criadoEm,
            atualizadoEm: f.atualizadoEm,
            postCount: f.festivalPost?.length || 0,
            posts: f.festivalPost?.map((fp: any) => ({
                ...fp.post,
                imagens: fp.post.imagens ? JSON.parse(fp.post.imagens) : null,
            })) || [],
        }))

        return res.status(200).json({ data: resultado })
    } catch (error) {
        console.error('Erro ao buscar festivais:', error)
        return res.status(500).json({ error: 'Erro ao buscar festivais' })
    }
}

// GET /festivais/:slug - busca um festival pelo nome (slug-like)
export const getFestivalBySlug = async (req: any, res: any) => {
    try {
        const { slug } = req.params

        // Normaliza o slug: converte hífens de volta para espaços para buscar pelo nome do festival.
        // O frontend monta o slug como nome.toLowerCase().replace(/\s+/g, '-'), então "Festival de Verão"
        // vira "festival-de-verão" na URL. Sem essa normalização, o contains nunca casa (espaço vs hífen).
        const nomeBusca = slug.replace(/-/g, ' ')

        // Busca por nome (case insensitive, permite espaços/hífens)
        const festival = await prisma.festival.findFirst({
            where: {
                nome: {
                    contains: nomeBusca,
                },
            },
            include: {
                festivalPost: {
                    include: {
                        post: {
                            include: {
                                user: {
                                    select: {
                                        id: true,
                                        nome: true,
                                        nomeUsuario: true,
                                        imagemPerfil: true,
                                    },
                                },
                            },
                            select: {
                                id: true,
                                slug: true,
                                titulo: true,
                                conteudo: true,
                                imagens: true,
                                legendas: true,
                                autorId: true,
                                dataPostagem: true,
                                dataAtualizacao: true,
                                user: true,
                                _count: {
                                    select: { liked: true, comentario: true },
                                },
                            },
                        },
                    },
                },
            },
        })

        if (!festival) {
            return res.status(404).json({ error: 'Festival não encontrado' })
        }

        const resultado = {
            id: festival.id,
            nome: festival.nome,
            descricao: festival.descricao,
            local: festival.local,
            imagem: festival.imagem,
            criadoEm: festival.criadoEm,
            atualizadoEm: festival.atualizadoEm,
            posts: festival.festivalPost?.map((fp: any) => ({
                ...fp.post,
                imagens: fp.post.imagens ? JSON.parse(fp.post.imagens) : null,
            })) || [],
        }

        return res.status(200).json({ data: resultado })
    } catch (error) {
        console.error('Erro ao buscar festival:', error)
        return res.status(500).json({ error: 'Erro ao buscar festival' })
    }
}

// POST /post-festival-request - usuário solicita inclusão de post em festival
export const solicitarPostParaFestival: RequestHandler = async (req: any, res: any) => {
    try {
        const user = req.user
        if (!user) {
            return res.status(401).json({ error: 'Usuário não autenticado' })
        }

        const { postSlug, festivalId } = req.body
        if (!postSlug || !festivalId) {
            return res.status(400).json({ error: 'postSlug e festivalId são obrigatórios' })
        }

        // Verificar se o post existe
        const post = await prisma.post.findUnique({
            where: { slug: postSlug },
            select: { id: true, slug: true, titulo: true }
        })
        if (!post) {
            return res.status(404).json({ error: 'Postagem não encontrada' })
        }

        // Verificar se o festival existe
        const festival = await prisma.festival.findUnique({
            where: { id: festivalId },
            select: { id: true, nome: true }
        })
        if (!festival) {
            return res.status(404).json({ error: 'Festival não encontrado' })
        }

        // Verificar se já existe uma solicitação para este post neste festival
        const existente = await prisma.festivalPostRequest.findFirst({
            where: {
                postSlug,
                festivalId
            }
        })
        if (existente) {
            return res.status(409).json({ error: 'Já existe uma solicitação para este post neste festival' })
        }

        const solicitacao = await prisma.festivalPostRequest.create({
            data: {
                postSlug,
                festivalId,
                solicitanteId: user.id,
                status: 'PENDENTE'
            }
        })

        return res.status(201).json({
            data: solicitacao,
            message: 'Solicitação enviada com sucesso'
        })
    } catch (error) {
        console.error('Erro ao solicitar post para festival:', error)
        return res.status(500).json({ error: 'Erro ao solicitar inclusão de post no festival' })
    }
}