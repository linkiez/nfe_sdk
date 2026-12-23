import { CEventosRtcE211110V100GcbsCredPres } from '../../classes/Eventos_RTC/CEventosRtcE211110V100GcbsCredPres';

import { CEventosRtcE211110V100GibsCredPres } from '../../classes/Eventos_RTC/CEventosRtcE211110V100GibsCredPres';

/**
 * Informações de crédito presumido por item
 */
export interface IEventosRtcE211110V100GCredPresOper {
  /**
   * Runtime class discriminator.
   */
  "@class"?: string;
  /**
   * Valor da base de cálculo do item
   */
  vBCCredPres?: unknown;
  /**
   * Código de Classificação do Crédito presumido, conforme tabela cCredPres (Anexo IV)
   */
  cCredPres?: unknown;
  /**
   * Grupo de Informações do Crédito Presumido do IBS
   */
  gIBSCredPres?: CEventosRtcE211110V100GibsCredPres;
  /**
   * Grupo de Informações do Crédito Presumido da CBS
   */
  gCBSCredPres?: CEventosRtcE211110V100GcbsCredPres;
}
