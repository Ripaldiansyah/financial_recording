/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/

import router from '@adonisjs/core/services/router'
import { middleware } from '#start/kernel'

router.post('/register', '#controllers/auth_controller.register')
router.post('/login', '#controllers/auth_controller.login')

router
  .group(() => {
    router.resource('transaction_transfers', '#controllers/transaction_transfers_controller')
    router.resource('balances', '#controllers/balances_controller')
    router.resource('transactions', '#controllers/transactions_controller')
    router.resource('transaction_items', '#controllers/transaction_items_controller')
  })
  .prefix('api')
  .use(middleware.auth())
