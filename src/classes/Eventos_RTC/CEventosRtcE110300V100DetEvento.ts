import { assignSchemaProperties } from '../../canonical/shared/assign-schema-properties';
import { CEventosRtcE110300V100EventoPgto } from './CEventosRtcE110300V100EventoPgto';

/**
 * Schema XML de validação do Evento de Vinculação da Transação de Pagamento no DF-e (110300)
 */
export class CEventosRtcE110300V100DetEvento {
    /**
     * Runtime class discriminator.
     */
    public "@class"?: string;

    /**
     * Código do Órgão Autor do Evento
     */
    public cOrgaoAutor?: unknown;
    /**
     * Versão do Aplicativo que recebeu o Evento
     */
    public verAplic?: unknown;
    /**
     * Número do protocolo de autorização do DF-e
     */
    public nProt?: unknown;
    /**
     * Dados do Pagamento
     */
    public gPgto?: CEventosRtcE110300V100EventoPgto;

    /**
     * Creates a new schema-backed CEventosRtcE110300V100DetEvento instance.
     * Schema context: Schema XML de validação do Evento de Vinculação da Transação de Pagamento no DF-e (110300)
     * @param props - Initial schema-backed values used to populate the instance.
     */
    public constructor(props?: CEventosRtcE110300V100DetEvento) {
        this["@class"] = ".CEventosRtcE110300V100DetEvento";


        if (props) {

            assignSchemaProperties(this, props, ["cOrgaoAutor", "verAplic", "nProt"]);
        	this.gPgto = (props.gPgto) ? new CEventosRtcE110300V100EventoPgto(props.gPgto): undefined;
        }
    }
}
