/**
 * Informações de quantidade de estoque influenciadas pelo evento
 */
export interface IEventosRtcE112120V100GControleEstoque {
  /**
   * Runtime class discriminator.
   */
  "@class"?: string;
  /**
   * Informar a quantidade que não atendeu aos requisitos para a conversão em isenção
   */
  qtde?: unknown;
}
