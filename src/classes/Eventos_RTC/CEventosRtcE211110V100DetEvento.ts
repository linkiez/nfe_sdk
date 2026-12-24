import { assignSchemaProperties } from '../../canonical/shared/assign-schema-properties';
import { CEventosRtcE211110V100GCredPresOper } from './CEventosRtcE211110V100GCredPresOper';

/**
 * Detalhes do Evento
 */
export class CEventosRtcE211110V100DetEvento {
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
     * Informações de crédito presumido por item
     */
    public gCredPresOper?: CEventosRtcE211110V100GCredPresOper;

    /**
     * Creates a new schema-backed CEventosRtcE211110V100DetEvento instance.
     * Schema context: Detalhes do Evento
     * @param props - Initial schema-backed values used to populate the instance.
     */
    public constructor(props?: CEventosRtcE211110V100DetEvento) {
        this["@class"] = ".CEventosRtcE211110V100DetEvento";


        if (props) {

            assignSchemaProperties(this, props, ["cOrgaoAutor", "verAplic"]);
        	this.gCredPresOper = (props.gCredPresOper) ? new CEventosRtcE211110V100GCredPresOper(props.gCredPresOper): undefined;
        }
    }
}
