import User from '#models/user'
import { Infer } from '@vinejs/vine/types'
import { loginValidator, registerValidator } from '#validators/auth_validator'

export default class AuthService {
  async register(payload: Infer<typeof registerValidator>) {
    const user = await User.create(payload)
    const token = await User.accessTokens.create(user)
    return token
  }

  async login(payload: Infer<typeof loginValidator>) {
    const user = await User.verifyCredentials(payload.username, payload.password)
    const token = await User.accessTokens.create(user)
    return token
  }
}
