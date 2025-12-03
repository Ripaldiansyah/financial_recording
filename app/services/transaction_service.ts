import Transaction from '#models/transaction'
import db from '@adonisjs/lucid/services/db'
import { Infer } from '@vinejs/vine/types'
import {
  createTransactionValidator,
  updateTransactionValidator,
} from '#validators/transaction_validator'
import { DateTime } from 'luxon'
import Balance from '#models/balance'

export default class TransactionService {
  async getAll(
    userId: number,
    month?: number,
    year?: number,
    page: number = 1,
    limit: number = 10
  ) {
    // Use current month/year if not provided
    const now = DateTime.now()
    const targetMonth = month ?? now.month
    const targetYear = year ?? now.year

    // Calculate start and end of the month
    const startOfMonth = DateTime.fromObject({
      year: targetYear,
      month: targetMonth,
      day: 1,
    }).startOf('day')
    const endOfMonth = startOfMonth.endOf('month')

    // Fetch paginated transactions with relations
    const transactions = await Transaction.query()
      .where('user_id', userId)
      .whereBetween('created_at', [startOfMonth.toISO()!, endOfMonth.toISO()!])
      .preload('transactionItems')
      .preload('transactionTransfer', (query) => {
        query.preload('fromBalance')
        query.preload('toBalance')
      })
      .orderBy('created_at', 'desc')
      .paginate(page, limit)

    // Calculate totals using database aggregates for better performance
    const [{ totalExpenditure }] = (await Transaction.query()
      .where('user_id', userId)
      .where('type', 'expense')
      .whereBetween('created_at', [startOfMonth.toISO()!, endOfMonth.toISO()!])
      .sum('total_amount as totalExpenditure')) as any

    const [{ totalIncome }] = (await Transaction.query()
      .where('user_id', userId)
      .where('type', 'income')
      .whereBetween('created_at', [startOfMonth.toISO()!, endOfMonth.toISO()!])
      .sum('total_amount as totalIncome')) as any

    return {
      meta: transactions.getMeta(),
      data: transactions.all(),
      month: targetMonth,
      year: targetYear,
      totalExpenditure: Number(totalExpenditure) || 0,
      totalIncome: Number(totalIncome) || 0,
    }
  }

  async getById(id: number) {
    return Transaction.query()
      .where('id', id)
      .preload('transactionItems')
      .preload('transactionTransfer')
      .firstOrFail()
  }

  async create(payload: Infer<typeof createTransactionValidator> & { userId: number }) {
    const trx = await db.transaction()

    try {
      const { fromBalanceId, toBalanceId, transactionItems, ...transactionData } = payload

      const balanceId = payload.balanceId ?? toBalanceId

      const transaction = await Transaction.create(
        { ...transactionData, balanceId },
        { client: trx }
      )

      if (payload.type === 'transfer') {
        // Create transaction transfer record

        await transaction.related('transactionTransfer').create(
          {
            fromBalanceId: payload.fromBalanceId,
            toBalanceId: payload.toBalanceId,
          },
          { client: trx }
        )

        const fromBalance = await Balance.query({ client: trx })
          .where('id', payload.fromBalanceId!)
          .forUpdate()
          .firstOrFail()

        const toBalance = await Balance.query({ client: trx })
          .where('id', payload.toBalanceId!)
          .forUpdate()
          .firstOrFail()

        fromBalance.totalBalance = Number(fromBalance.totalBalance) - transaction.totalAmount
        toBalance.totalBalance = Number(toBalance.totalBalance) + transaction.totalAmount

        //transaction write to balance
        const transactionToBalance = await Transaction.create(
          {
            ...transactionData,
            balanceId: toBalanceId,
            type: 'income',
            description: `Terima transfer dari balance ${fromBalance.balanceName}`,
          },
          { client: trx }
        )
        await transactionToBalance.related('transactionItems').create(
          {
            amount: transaction.totalAmount,
            note: `Terima transfer dari balance ${fromBalance.balanceName}`,
          },
          { client: trx }
        )

        await fromBalance.save()
        await toBalance.save()
      } else {
        // Create transaction items for income/expense
        if (payload.transactionItems && payload.transactionItems.length > 0) {
          await transaction
            .related('transactionItems')
            .createMany(payload.transactionItems, { client: trx })

          const balance = await Balance.query({ client: trx })
            .where('id', transaction.balanceId!)
            .forUpdate()
            .firstOrFail()
          const balanceChange =
            transaction.type === 'income' ? transaction.totalAmount : -transaction.totalAmount
          balance.totalBalance = Number(balance.totalBalance) + balanceChange
          await balance.save()
        }
      }

      await trx.commit()
      return transaction
    } catch (error) {
      await trx.rollback()
      throw error
    }
  }

  async update(id: number, payload: Infer<typeof updateTransactionValidator>) {
    const transaction = await Transaction.findOrFail(id)
    transaction.merge(payload)
    return transaction.save()
  }

  async delete(id: number) {
    const transaction = await Transaction.findOrFail(id)
    await transaction.delete()
    return { message: 'Transaction deleted successfully' }
  }
}
