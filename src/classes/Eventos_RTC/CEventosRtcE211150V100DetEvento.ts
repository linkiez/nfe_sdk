import { assignSchemaProperties } from '../../canonical/shared/assign-schema-properties';
import { CEventosRtcE211150V100GCredito } from './CEventosRtcE211150V100GCredito';

/**
 * Detalhes do Evento
 */
export class CEventosRtcE211150V100DetEvento {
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
     * Informações de crédito
     */
    public gCredito?: CEventosRtcE211150V100GCredito;

    /**
     * Creates a new schema-backed CEventosRtcE211150V100DetEvento instance.
     * Schema context: Detalhes do Evento
     * @param props - Initial schema-backed values used to populate the instance.
     */
    public constructor(props?: CEventosRtcE211150V100DetEvento) {
        this["@class"] = ".CEventosRtcE211150V100DetEvento";


        if (props) {

            assignSchemaProperties(this, props, ["cOrgaoAutor", "verAplic"]);
        	this.gCredito = (props.gCredito) ? new CEventosRtcE211150V100GCredito(props.gCredito): undefined;
        }
    }
}
