import jwt from 'jsonwebtoken'
import { SignOptions } from 'jsonwebtoken'

export const createJWT = (payload: any, expiresIn: string | number = '7d'): string => {
    const jti = crypto.randomUUID()
    const options: SignOptions = { expiresIn: expiresIn as SignOptions['expiresIn'] }
    return jwt.sign(
        { ...payload, jti },
        process.env.JWT_SECRET_KEY as string,
        options
    ) as string
}

export const verifyJWT = (token: string) => {
    try {
        return jwt.verify(token, process.env.JWT_SECRET_KEY as string)
    } catch (error) {
        return false
    }
}