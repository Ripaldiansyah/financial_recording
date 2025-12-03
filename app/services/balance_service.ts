import Balance from '#models/balance'
import Transaction from '#models/transaction'
import { Infer } from '@vinejs/vine/types'
import { createBalanceValidator, updateBalanceValidator } from '#validators/balance_validator'
import { Exception } from '@adonisjs/core/exceptions'

export default class BalanceService {
  async getAll(userId: number, month?: number, year?: number) {
    const balances = await Balance.query().where('user_id', userId)
    const totalBalance = balances.reduce(
      (total, balance) => total + Number(balance.totalBalance),
      0
    )

    const date = new Date()
    const currentMonth = month || date.getMonth() + 1
    const currentYear = year || date.getFullYear()

    // Get monthly income and expense for each balance
    const transactions = await Transaction.query()
      .where('user_id', userId)
      .whereRaw('EXTRACT(MONTH FROM created_at) = ?', [currentMonth])
      .whereRaw('EXTRACT(YEAR FROM created_at) = ?', [currentYear])
      .groupBy('balance_id', 'type')
      .select('balance_id', 'type')
      .sum('total_amount as total')

    const balancesWithMonthlyStats = balances.map((balance) => {
      const balanceTransactions = transactions.filter(
        (t: Transaction) => t.balanceId === balance.id
      )
      const monthlyIncome =
        balanceTransactions.find((t: Transaction) => t.type === 'income')?.$extras.total || 0
      const monthlyExpense =
        balanceTransactions.find((t: Transaction) => t.type === 'expense')?.$extras.total || 0

      return {
        ...balance.serialize(),
        monthlyIncome: Number(monthlyIncome),
        monthlyExpense: Number(monthlyExpense),
      }
    })

    return {
      totalBalance: Number(totalBalance),
      wallet: balancesWithMonthlyStats,
    }
  }

  async getById(id: number, userId: number) {
    const balance = await Balance.findOrFail(id)

    const isMine = balance.userId === userId

    if (!isMine) {
      const error = new Exception('You are not authorized to view this balance', {
        status: 403,
        code: 'E_UNAUTHORIZED',
      })

      throw error
    }

    return balance
  }

  async create(payload: Infer<typeof createBalanceValidator> & { userId: number }) {
    const exist = await Balance.query()
      .where('balance_name', payload.balanceName)
      .where('user_id', payload.userId)
      .first()
    if (exist) {
      const error = new Exception('Balance name already exists', {
        status: 400,
        code: 'E_BALANCE_NAME_EXISTS',
      })

      throw error
    }
    return Balance.create(payload)
  }

  async update(id: number, payload: Infer<typeof updateBalanceValidator> & { userId: number }) {
    const balance = await Balance.findOrFail(id)

    const isMine = balance.userId === payload.userId

    if (!isMine) {
      const error = new Exception('You are not authorized to update this balance', {
        status: 403,
        code: 'E_UNAUTHORIZED',
      })

      throw error
    }

    if (payload.balanceName) {
      const exist = await Balance.query()
        .where('balance_name', payload.balanceName)
        .where('id', '!=', id)
        .where('user_id', payload.userId)
        .first()
      if (exist) {
        const error = new Exception('Balance name already exists', {
          status: 400,
          code: 'E_BALANCE_NAME_EXISTS',
        })

        throw error
      }
    }

    balance.merge(payload)
    return balance.save()
  }

  async delete(id: number) {
    const balance = await Balance.findOrFail(id)
    await balance.delete()
    return { message: 'Balance deleted successfully' }
  }
}
