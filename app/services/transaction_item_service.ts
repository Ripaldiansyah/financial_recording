import TransactionItem from '#models/transaction_item'
import { Infer } from '@vinejs/vine/types'
import {
  createTransactionItemValidator,
  updateTransactionItemValidator,
} from '#validators/transaction_item_validator'

export default class TransactionItemService {
  async getAll(userId: number) {
    return TransactionItem.query().where('user_id', userId)
  }

  async getById(id: number) {
    return TransactionItem.findOrFail(id)
  }

  async create(payload: Infer<typeof createTransactionItemValidator>) {
    return TransactionItem.create(payload)
  }

  async update(id: number, payload: Infer<typeof updateTransactionItemValidator>) {
    const transactionItem = await TransactionItem.findOrFail(id)
    transactionItem.merge(payload)
    return transactionItem.save()
  }

  async delete(id: number) {
    const transactionItem = await TransactionItem.findOrFail(id)
    await transactionItem.delete()
    return { message: 'Transaction item deleted successfully' }
  }
}
