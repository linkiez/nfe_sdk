/**
 * Informações de quantidade de estoque influenciadas pelo evento
 */
export interface IEventosRtcE211124V100GControleEstoque {
  /**
   * Runtime class discriminator.
   */
  "@class"?: string;
  /**
   * Informar a quantidade que foi objeto de roubo, perda, furto ou perecimento
   */
  qPerecimento?: unknown;
}
