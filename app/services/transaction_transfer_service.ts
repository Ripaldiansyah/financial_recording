import TransactionTransfer from '#models/transaction_transfer'
import { Infer } from '@vinejs/vine/types'
import {
  createTransactionTransferValidator,
  updateTransactionTransferValidator,
} from '#validators/transaction_transfer_validator'

export default class TransactionTransferService {
  async getAll() {
    return TransactionTransfer.all()
  }

  async getById(id: number) {
    return TransactionTransfer.findOrFail(id)
  }

  async create(payload: Infer<typeof createTransactionTransferValidator>) {
    return TransactionTransfer.create(payload)
  }

  async update(id: number, payload: Infer<typeof updateTransactionTransferValidator>) {
    const transactionTransfer = await TransactionTransfer.findOrFail(id)
    transactionTransfer.merge(payload)
    return transactionTransfer.save()
  }

  async delete(id: number) {
    const transactionTransfer = await TransactionTransfer.findOrFail(id)
    await transactionTransfer.delete()
    return { message: 'Transaction transfer deleted successfully' }
  }
}
