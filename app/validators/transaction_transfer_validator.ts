import vine from '@vinejs/vine'

export const createTransactionTransferValidator = vine.compile(
  vine.object({
    transactionId: vine.number().positive(),
    fromBalanceId: vine.number().positive().nullable(),
    toBalanceId: vine.number().positive().nullable(),
  })
)

export const updateTransactionTransferValidator = vine.compile(
  vine.object({
    transactionId: vine.number().positive().optional(),
    fromBalanceId: vine.number().positive().nullable().optional(),
    toBalanceId: vine.number().positive().nullable().optional(),
  })
)
