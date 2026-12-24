import { CEventosRtcE110300V100EventoPgto } from '../../classes/Eventos_RTC/CEventosRtcE110300V100EventoPgto';

/**
 * Schema XML de validação do Evento de Vinculação da Transação de Pagamento no DF-e (110300)
 */
export interface IEventosRtcE110300V100DetEvento {
  /**
   * Runtime class discriminator.
   */
  "@class"?: string;
  /**
   * Código do Órgão Autor do Evento
   */
  cOrgaoAutor?: unknown;
  /**
   * Versão do Aplicativo que recebeu o Evento
   */
  verAplic?: unknown;
  /**
   * Número do protocolo de autorização do DF-e
   */
  nProt?: unknown;
  /**
   * Dados do Pagamento
   */
  gPgto?: CEventosRtcE110300V100EventoPgto;
}
