/**
 * Informações de quantidade de estoque influenciadas pelo evento
 */
export interface IEventosRtcE211130V100GControleEstoque {
  /**
   * Runtime class discriminator.
   */
  "@class"?: string;
  /**
   * Informar a quantidade do item a ser imobilizado
   */
  qImobilizado?: unknown;
}
