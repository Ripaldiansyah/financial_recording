import type { HttpContext } from '@adonisjs/core/http'
import TransactionService from '#services/transaction_service'
import {
  createTransactionValidator,
  updateTransactionValidator,
} from '#validators/transaction_validator'
import { inject } from '@adonisjs/core'
import { Exception } from '@adonisjs/core/exceptions'

@inject()
export default class TransactionsController {
  constructor(protected transactionService: TransactionService) {}

  async index({ auth, request, response }: HttpContext) {
    if (!auth.user) {
      const error = new Exception('Unauthorized', {
        status: 401,
        code: 'E_UNAUTHORIZED',
      })

      throw error
    }

    // Get optional month and year from query parameters
    const month = request.input('month') ? parseInt(request.input('month')) : undefined
    const year = request.input('year') ? parseInt(request.input('year')) : undefined
    const page = request.input('page', 1)
    const limit = request.input('limit', 10)

    const transactions = await this.transactionService.getAll(
      auth.user.id,
      month,
      year,
      page,
      limit
    )

    return response.status(200).json({
      data: transactions,
      message: 'Transactions fetched successfully',
    })
  }

  async store({ request, auth }: HttpContext) {
    if (!auth.user) {
      const error = new Exception('Unauthorized', {
        status: 401,
        code: 'E_UNAUTHORIZED',
      })

      throw error
    }

    const user = auth.user!

    const payload = await request.validateUsing(createTransactionValidator)
    return this.transactionService.create({ ...payload, userId: user.id })
  }

  async show({ params }: HttpContext) {
    return this.transactionService.getById(params.id)
  }

  async update({ params, request }: HttpContext) {
    const payload = await request.validateUsing(updateTransactionValidator)
    return this.transactionService.update(params.id, payload)
  }

  async destroy({ params }: HttpContext) {
    return this.transactionService.delete(params.id)
  }
}
