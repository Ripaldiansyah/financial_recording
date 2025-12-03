import type { HttpContext } from '@adonisjs/core/http'
import TransactionTransferService from '#services/transaction_transfer_service'
import {
  createTransactionTransferValidator,
  updateTransactionTransferValidator,
} from '#validators/transaction_transfer_validator'
import { inject } from '@adonisjs/core'

@inject()
export default class TransactionTransfersController {
  constructor(protected transactionTransferService: TransactionTransferService) {}

  /**
   * Display a list of resource
   */
  async index({}: HttpContext) {
    return this.transactionTransferService.getAll()
  }

  /**
   * Handle the form submission for creating a new resource
   */
  async store({ request }: HttpContext) {
    const payload = await request.validateUsing(createTransactionTransferValidator)
    return this.transactionTransferService.create(payload)
  }

  /**
   * Show individual record
   */
  async show({ params }: HttpContext) {
    return this.transactionTransferService.getById(params.id)
  }

  /**
   * Handle the form submission for updating a specific resource
   */
  async update({ params, request }: HttpContext) {
    const payload = await request.validateUsing(updateTransactionTransferValidator)
    return this.transactionTransferService.update(params.id, payload)
  }

  /**
   * Delete individual record
   */
  async destroy({ params }: HttpContext) {
    return this.transactionTransferService.delete(params.id)
  }
}
