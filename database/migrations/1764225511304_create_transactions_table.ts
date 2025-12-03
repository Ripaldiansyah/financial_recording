import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'transactions'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.integer('user_id').unsigned().references('id').inTable('users').onDelete('CASCADE')
      table
        .integer('balance_id')
        .unsigned()
        .references('id')
        .inTable('balances')
        .onDelete('SET NULL')
      table.enum('type', ['income', 'expense', 'transfer']).notNullable()
      table.decimal('total_amount', 12, 2).notNullable()
      table.string('description').nullable()
      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
