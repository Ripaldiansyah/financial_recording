import type { HttpContext } from '@adonisjs/core/http'
import TransactionItemService from '#services/transaction_item_service'
import {
  createTransactionItemValidator,
  updateTransactionItemValidator,
} from '#validators/transaction_item_validator'
import { inject } from '@adonisjs/core'
import { Exception } from '@adonisjs/core/exceptions'

@inject()
export default class TransactionItemsController {
  constructor(protected transactionItemService: TransactionItemService) {}

  async index({ auth }: HttpContext) {
    if (!auth.user) {
      const error = new Exception('Unauthorized', {
        status: 401,
        code: 'E_UNAUTHORIZED',
      })

      throw error
    }
    return this.transactionItemService.getAll(auth.user.id)
  }

  async store({ request }: HttpContext) {
    const payload = await request.validateUsing(createTransactionItemValidator)
    return this.transactionItemService.create(payload)
  }

  async show({ params }: HttpContext) {
    return this.transactionItemService.getById(params.id)
  }

  async update({ params, request }: HttpContext) {
    const payload = await request.validateUsing(updateTransactionItemValidator)
    return this.transactionItemService.update(params.id, payload)
  }

  async destroy({ params }: HttpContext) {
    return this.transactionItemService.delete(params.id)
  }
}
