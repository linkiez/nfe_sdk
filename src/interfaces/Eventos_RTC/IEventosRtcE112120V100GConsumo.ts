import { CEventosRtcE112120V100GControleEstoque } from '../../classes/Eventos_RTC/CEventosRtcE112120V100GControleEstoque';

/**
 * Informações por item da NF-e de importação. Nota: a quantidade de ocorrências não pode ser maior que a quantidade de itens da NF-e de aquisição
 */
export interface IEventosRtcE112120V100GConsumo {
  /**
   * Runtime class discriminator.
   */
  "@class"?: string;
  /**
   * Valor do IBS correspondente à quantidade que não atendeu aos requisitos para a conversão em isenção
   */
  vIBS?: unknown;
  /**
   * Valor do CBS correspondente à quantidade que não atendeu aos requisitos para a conversão em isenção
   */
  vCBS?: unknown;
  /**
   * Informações de quantidade de estoque influenciadas pelo evento
   */
  gControleEstoque?: CEventosRtcE112120V100GControleEstoque;
}
