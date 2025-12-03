import vine from '@vinejs/vine'

export const createTransactionValidator = vine.compile(
  vine.object({
    // userId: vine.number().positive(),
    balanceId: vine.number().positive().nullable().optional(),
    type: vine.enum(['income', 'expense', 'transfer']),
    totalAmount: vine.number().decimal([0, 2]).positive(),
    description: vine.string().trim().maxLength(500).nullable().optional(),
    fromBalanceId: vine.number().positive().nullable().optional(),
    toBalanceId: vine.number().positive().nullable().optional(),
    transactionItems: vine
      .array(
        vine.object({
          amount: vine.number().decimal([0, 2]).positive(),
          note: vine.string().trim().maxLength(500).nullable().optional(),
        })
      )
      .nullable()
      .optional(),
  })
)

export const updateTransactionValidator = vine.compile(
  vine.object({
    userId: vine.number().positive().optional(),
    balanceId: vine.number().positive().nullable().optional(),
    type: vine.enum(['income', 'expense', 'transfer']).optional(),
    totalAmount: vine.number().decimal([0, 2]).positive().optional(),
    description: vine.string().trim().maxLength(500).nullable().optional(),
  })
)
