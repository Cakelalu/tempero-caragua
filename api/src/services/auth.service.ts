import { user } from '@prisma/client'
import { createJWT, verifyJWT } from '../libs/jwt'
import type { TokenPayload } from '../types/token-payload'
import { getUserById } from './user.service'
import type { Request } from 'express'

export const createToken = (user: User) => {
    return createJWT({ id: user.id })
}

export const verifyRequest = async (req: Request) => {
    const { authorization } = req.headers
    if (authorization) {
        const token = authorization.split(' ')[1]
        if (token) {
            const payload = verifyJWT(token)
            if (payload) {
                const user_id = (payload as TokenPayload)?.id || (payload as TokenPayload)?.userId
                if (user_id) {
                    const user = await getUserById(user_id as string)
                    if (user) return user
                }
            }
        }
    }
    return false
}