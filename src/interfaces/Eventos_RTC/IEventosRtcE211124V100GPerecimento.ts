import { CEventosRtcE211124V100GControleEstoque } from '../../classes/Eventos_RTC/CEventosRtcE211124V100GControleEstoque';

/**
 * Informações por item da Nota de Aquisição
 */
export interface IEventosRtcE211124V100GPerecimento {
  /**
   * Runtime class discriminator.
   */
  "@class"?: string;
  /**
   * Valor do IBS na Nota de Aquisição correspondente à quantidade que foi objeto de roubo, perda, furto ou perecimento
   */
  vIBS?: unknown;
  /**
   * Valor da CBS na Nota de Aquisição correspondente à quantidade que foi objeto de roubo, perda, furto ou perecimento
   */
  vCBS?: unknown;
  /**
   * Informações de quantidade de estoque influenciadas pelo evento
   */
  gControleEstoque?: CEventosRtcE211124V100GControleEstoque;
}
