import { CEventosRtcE112120V100GConsumo } from '../../classes/Eventos_RTC/CEventosRtcE112120V100GConsumo';

/**
 * Detalhes do Evento
 */
export interface IEventosRtcE112120V100DetEvento {
  /**
   * Runtime class discriminator.
   */
  "@class"?: string;
  /**
   * Código da UF do autor do Evento
   */
  cOrgaoAutor?: unknown;
  /**
   * Versão do aplicativo do autor do evento
   */
  verAplic?: unknown;
  /**
   * Informações por item da NF-e de importação. Nota: a quantidade de ocorrências não pode ser maior que a quantidade de itens da NF-e de aquisição
   */
  gConsumo?: CEventosRtcE112120V100GConsumo;
}
