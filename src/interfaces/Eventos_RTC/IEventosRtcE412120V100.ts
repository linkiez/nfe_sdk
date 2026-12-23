import { CEventosRtcE412120V100DetEvento } from '../../classes/Eventos_RTC/CEventosRtcE412120V100DetEvento';

/**
 * Type contract for IEventosRtcE412120V100.
 */
export interface IEventosRtcE412120V100 {
  /**
   * Runtime class discriminator.
   */
  "@class"?: string;
  /**
   * Detalhes do Evento
   */
  detEvento?: CEventosRtcE412120V100DetEvento;
}
