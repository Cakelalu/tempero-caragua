
import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import * as userController from '../controllers/user.controller'
import * as mainController from '../controllers/main.controller'
import { addPost, editPost } from '../controllers/user.controller'
import { auth } from '../middlewares/auth'

export const userRoutes = Router()

// Rate limiting específico para criação de comentários (protege contra spam)
const commentCreateLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minuto
    max: 10, // 10 comentários por IP por minuto
    message: { error: 'Muitos comentários. Tente novamente mais tarde.' },
    standardHeaders: true,
    legacyHeaders: false,
})

// Autenticação do ImageKit
userRoutes.get('/imagekit/auth', auth, userController.getImageKitAuth)

userRoutes.get('/favoritos', auth, userController.getFavoritePosts)
userRoutes.post('/post/:slug/favoritar', auth, userController.addFavoritePost)
userRoutes.post('/post/:slug/curtir', auth, userController.likePost)
userRoutes.post('/post/:slug/comentarios', auth, commentCreateLimiter, userController.createComentario)
userRoutes.get('/post/:slug/comentarios', auth, userController.getComentariosPorPost)
userRoutes.delete('/comentarios/:id', auth, userController.deleteComentario)
userRoutes.get('/search', auth, userController.searchUsers)
userRoutes.get('/u/', auth, userController.getAccountProfile)
userRoutes.get('/u/:id', auth, userController.getAccountProfile)
userRoutes.get('/u/posts', auth, userController.getAccountPosts)
userRoutes.patch('/u/profile', auth, userController.updateAccountProfile)
userRoutes.patch('/u/password', auth, userController.updateAccountPassword)
userRoutes.delete('/u', auth, userController.deleteAccount)
userRoutes.post('/u/:id/seguir', auth, userController.followUser)
userRoutes.delete('/u/:id/deixar-seguir', auth, userController.unfollowUser)
userRoutes.get('/u/:id/esta-seguindo', auth, userController.checkIfFollowing)
userRoutes.delete('/post/:slug', auth, userController.deletePost)
userRoutes.post('/posts', auth, userController.addPost)
userRoutes.post('/post/:slug', auth, userController.editPost)
