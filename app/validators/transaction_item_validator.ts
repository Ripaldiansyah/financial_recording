import vine from '@vinejs/vine'

export const createTransactionItemValidator = vine.compile(
  vine.object({
    transactionId: vine.number().positive(),
    amount: vine.number().decimal([0, 2]),
    note: vine.string().trim().maxLength(500).nullable().optional(),
  })
)

export const updateTransactionItemValidator = vine.compile(
  vine.object({
    transactionId: vine.number().positive().optional(),
    amount: vine.number().decimal([0, 2]).optional(),
    note: vine.string().trim().maxLength(500).nullable().optional(),
  })
)
