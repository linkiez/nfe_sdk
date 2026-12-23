import { CEventosRtcE212120V100DetEvento } from '../../classes/Eventos_RTC/CEventosRtcE212120V100DetEvento';

/**
 * Type contract for IEventosRtcE212120V100.
 */
export interface IEventosRtcE212120V100 {
  /**
   * Runtime class discriminator.
   */
  "@class"?: string;
  /**
   * Detalhes do Evento
   */
  detEvento?: CEventosRtcE212120V100DetEvento;
}
