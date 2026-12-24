import { CEventosRtcE110300V100DetEvento } from '../../classes/Eventos_RTC/CEventosRtcE110300V100DetEvento';

/**
 * Type contract for IEventosRtcE110300V100.
 */
export interface IEventosRtcE110300V100 {
  /**
   * Runtime class discriminator.
   */
  "@class"?: string;
  /**
   * Schema XML de validação do Evento de Vinculação da Transação de Pagamento no DF-e (110300)
   */
  detEvento?: CEventosRtcE110300V100DetEvento;
}
