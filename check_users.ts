import User from '#models/user'
import db from '@adonisjs/lucid/services/db'

async function run() {
  const users = await User.all()
  console.log('Users:', JSON.stringify(users, null, 2))
}

run()
  .then(() => process.exit(0))
  .catch(console.error)
