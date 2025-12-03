import { BaseCommand } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'
import User from '#models/user'

export default class CheckUsers extends BaseCommand {
  static commandName = 'check:users'
  static description = ''
  static settings = { loadApp: true }

  static options: CommandOptions = {}

  async run() {
    const users = await User.all()
    this.logger.info(JSON.stringify(users, null, 2))
  }
}
