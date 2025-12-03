import type { HttpContext } from '@adonisjs/core/http'
import BalanceService from '#services/balance_service'
import { createBalanceValidator, updateBalanceValidator } from '#validators/balance_validator'
import { inject } from '@adonisjs/core'
import { Exception } from '@adonisjs/core/exceptions'

@inject()
export default class BalancesController {
  constructor(protected balanceService: BalanceService) {}

  async index({ auth, response, request }: HttpContext) {
    const user = auth.user!

    if (!user) {
      const error = new Exception('Unauthorized', {
        status: 401,
        code: 'E_UNAUTHORIZED',
      })

      throw error
    }

    const { month, year } = request.qs()
    const balances = await this.balanceService.getAll(user.id, month, year)

    return response.status(200).json({
      data: balances,
      message: 'Wallets fetched successfully',
    })
  }

  async store({ request, auth, response }: HttpContext) {
    const payload = await request.validateUsing(createBalanceValidator)
    const user = auth.user!

    const balance = await this.balanceService.create({
      ...payload,
      userId: user.id,
    })

    return response.status(201).json({
      data: balance,
      message: 'Wallet created successfully',
    })
  }

  async show({ params, auth }: HttpContext) {
    if (!auth.user) {
      const error = new Exception('Unauthorized', {
        status: 401,
        code: 'E_UNAUTHORIZED',
      })

      throw error
    }
    return this.balanceService.getById(params.id, auth.user!.id)
  }

  async update({ params, request, auth, response }: HttpContext) {
    const payload = await request.validateUsing(updateBalanceValidator)

    const balance = await this.balanceService.update(params.id, {
      ...payload,
      userId: auth.user!.id,
    })

    return response.status(200).json({
      data: balance,
      message: 'Wallet updated successfully',
    })
  }

  async destroy({ params }: HttpContext) {
    return this.balanceService.delete(params.id)
  }
}
