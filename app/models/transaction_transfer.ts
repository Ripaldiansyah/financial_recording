import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import Transaction from '#models/transaction'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Balance from '#models/balance'

export default class TransactionTransfer extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare transactionId: number

  @column({ columnName: 'from_balance_id' })
  declare fromBalanceId: number | null

  @column({ columnName: 'to_balance_id' })
  declare toBalanceId: number | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  @belongsTo(() => Transaction)
  declare transaction: BelongsTo<typeof Transaction>

  @belongsTo(() => Balance, {
    foreignKey: 'fromBalanceId',
  })
  declare fromBalance: BelongsTo<typeof Balance>

  @belongsTo(() => Balance, {
    foreignKey: 'toBalanceId',
  })
  declare toBalance: BelongsTo<typeof Balance>
}
