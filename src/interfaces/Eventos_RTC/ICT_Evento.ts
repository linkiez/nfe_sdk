import { TEventosRtcTiposBasicoV103CodMunIbge } from '../../types/Eventos_RTC/TEventosRtcTiposBasicoV103CodMunIbge';

import { TEventosRtcTiposBasicoV103DateTimeUtc } from '../../types/Eventos_RTC/TEventosRtcTiposBasicoV103DateTimeUtc';

import { TEventosRtcTiposBasicoV103Uf } from '../../types/Eventos_RTC/TEventosRtcTiposBasicoV103Uf';

/**
 * Type contract for ICT_Evento.
 */
export interface ICT_Evento {
  /**
   * Runtime class discriminator.
   */
  "@class"?: string;
  /**
   * Data e Hora, formato UTC (AAAA-MM-DDThh:mm:ssTZD, onde TZD = +hh:mm ou -hh:mm)
   */
  dhPostagem?: TEventosRtcTiposBasicoV103DateTimeUtc;
  /**
   * Tipo Sigla da UF
   */
  UFAgencia?: TEventosRtcTiposBasicoV103Uf;
  /**
   * Tipo Código do Município da tabela do IBGE
   */
  cMunAgencia?: TEventosRtcTiposBasicoV103CodMunIbge;
}
