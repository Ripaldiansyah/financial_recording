import vine from '@vinejs/vine'

export const createBalanceValidator = vine.compile(
  vine.object({
    balanceName: vine.string().trim().minLength(1).maxLength(255),
    totalBalance: vine.number().decimal([0, 2]).optional(),
    icon: vine.string().trim().maxLength(255).nullable().optional(),
  })
)

export const updateBalanceValidator = vine.compile(
  vine.object({
    balanceName: vine.string().trim().minLength(1).maxLength(255).optional(),
    totalBalance: vine.number().decimal([0, 2]).optional(),
    icon: vine.string().trim().maxLength(255).nullable().optional(),
  })
)
