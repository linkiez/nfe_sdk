import { CEventosRtcE211150V100DetEvento } from '../../classes/Eventos_RTC/CEventosRtcE211150V100DetEvento';

/**
 * Type contract for IEventosRtcE211150V100.
 */
export interface IEventosRtcE211150V100 {
  /**
   * Runtime class discriminator.
   */
  "@class"?: string;
  /**
   * Detalhes do Evento
   */
  detEvento?: CEventosRtcE211150V100DetEvento;
}
