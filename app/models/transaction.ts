import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column, hasMany, hasOne } from '@adonisjs/lucid/orm'
import User from '#models/user'
import type { BelongsTo, HasMany, HasOne } from '@adonisjs/lucid/types/relations'
import Balance from '#models/balance'
import TransactionItem from '#models/transaction_item'
import TransactionTransfer from '#models/transaction_transfer'

export default class Transaction extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare userId: number

  @column()
  declare balanceId: number | null

  @column()
  declare type: 'income' | 'expense' | 'transfer'

  @column()
  declare totalAmount: number

  @column()
  declare description: string | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  @belongsTo(() => User)
  declare user: BelongsTo<typeof User>

  @belongsTo(() => Balance)
  declare balance: BelongsTo<typeof Balance>

  @hasMany(() => TransactionItem)
  declare transactionItems: HasMany<typeof TransactionItem>

  @hasOne(() => TransactionTransfer)
  declare transactionTransfer: HasOne<typeof TransactionTransfer>
}
