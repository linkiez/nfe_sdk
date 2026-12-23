import { assignSchemaProperties } from '../../canonical/shared/assign-schema-properties';
import { CEventosRtcE211122V100GCreditoCbs } from './CEventosRtcE211122V100GCreditoCbs';

/**
 * Detalhes do Evento
 */
export class CEventosRtcE211122V100DetEvento {
    /**
     * Runtime class discriminator.
     */
    public "@class"?: string;

    /**
     * Código da UF do autor do Evento
     */
    public cOrgaoAutor?: unknown;
    /**
     * Versão do aplicativo do autor do evento
     */
    public verAplic?: unknown;
    /**
     * Informações de crédito de CBS
     */
    public gCreditoCBS?: CEventosRtcE211122V100GCreditoCbs;

    /**
     * Creates a new schema-backed CEventosRtcE211122V100DetEvento instance.
     * Schema context: Detalhes do Evento
     * @param props - Initial schema-backed values used to populate the instance.
     */
    public constructor(props?: CEventosRtcE211122V100DetEvento) {
        this["@class"] = ".CEventosRtcE211122V100DetEvento";


        if (props) {

            assignSchemaProperties(this, props, ["cOrgaoAutor", "verAplic"]);
        	this.gCreditoCBS = (props.gCreditoCBS) ? new CEventosRtcE211122V100GCreditoCbs(props.gCreditoCBS): undefined;
        }
    }
}
