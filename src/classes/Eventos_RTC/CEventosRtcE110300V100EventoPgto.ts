import { assignSchemaProperties } from '../../canonical/shared/assign-schema-properties';
/**
 * Tipo Dados do Pagamento
 */
export class CEventosRtcE110300V100EventoPgto {
    /**
     * Runtime class discriminator.
     */
    public "@class"?: string;

    /**
     * CNPJ do recebedor do pagamento Informar zeros não significativos
     */
    public CNPJReceb?: unknown;
    /**
     * CNPJ base da instituição financeira ou de pagamento Informar zeros não significativos
     */
    public CNPJBasePSP?: unknown;
    /**
     * Schema attribute id transacao.
     */
    public $idTransacao?: any;

    /**
     * Creates a new schema-backed CEventosRtcE110300V100EventoPgto instance.
     * Schema context: Tipo Dados do Pagamento
     * @param props - Initial schema-backed values used to populate the instance.
     */
    public constructor(props?: CEventosRtcE110300V100EventoPgto) {
        this["@class"] = ".CEventosRtcE110300V100EventoPgto";


        if (props) {

            assignSchemaProperties(this, props, ["CNPJReceb", "CNPJBasePSP", "$idTransacao"]);
        }
    }
}
