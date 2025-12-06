import { logAction } from './db.js';

export const Logger = {
  async info(who, action, meta = {}) {
    try {
      console.log('[INFO]', action, meta);
      await logAction({ who, action, level: 'INFO', meta });
    } catch (e) {
      console.error('Logger error', e);
    }
  },
  async warn(who, action, meta = {}) {
    try {
      console.warn('[WARN]', action, meta);
      await logAction({ who, action, level: 'WARN', meta });
    } catch (e) {}
  },
  async error(who, action, meta = {}) {
    try {
      console.error('[ERROR]', action, meta);
      await logAction({ who, action, level: 'ERROR', meta });
    } catch (e) {}
  }
};
