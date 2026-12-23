import { CEventosRtcE412150V100DetEvento } from '../../classes/Eventos_RTC/CEventosRtcE412150V100DetEvento';

/**
 * Type contract for IEventosRtcE412150V100.
 */
export interface IEventosRtcE412150V100 {
  /**
   * Runtime class discriminator.
   */
  "@class"?: string;
  /**
   * Detalhes do Evento
   */
  detEvento?: CEventosRtcE412150V100DetEvento;
}
