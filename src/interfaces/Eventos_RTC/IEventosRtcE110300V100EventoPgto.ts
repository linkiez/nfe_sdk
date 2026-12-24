/**
 * Tipo Dados do Pagamento
 */
export interface IEventosRtcE110300V100EventoPgto {
  /**
   * Runtime class discriminator.
   */
  "@class"?: string;
  /**
   * CNPJ do recebedor do pagamento Informar zeros não significativos
   */
  CNPJReceb?: unknown;
  /**
   * CNPJ base da instituição financeira ou de pagamento Informar zeros não significativos
   */
  CNPJBasePSP?: unknown;
  /**
   * Schema attribute id transacao.
   */
  $idTransacao?: any;
}
