import type { Relogio } from '../domain/relogio.js';

export class RelogioSistema implements Relogio {
  agora(): Date {
    return new Date();
  }
}
