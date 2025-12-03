import type { HttpContext } from '@adonisjs/core/http'
import AuthService from '#services/auth_service'
import { loginValidator, registerValidator } from '#validators/auth_validator'
import { inject } from '@adonisjs/core'

@inject()
export default class AuthController {
  constructor(protected authService: AuthService) {}

  async register({ request }: HttpContext) {
    const payload = await request.validateUsing(registerValidator)
    return this.authService.register(payload)
  }

  async login({ request }: HttpContext) {
    const payload = await request.validateUsing(loginValidator)
    return this.authService.login(payload)
  }
}
