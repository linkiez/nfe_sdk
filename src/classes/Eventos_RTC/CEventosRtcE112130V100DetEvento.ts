import { assignSchemaProperties } from '../../canonical/shared/assign-schema-properties';
import { CEventosRtcE112130V100GPerecimento } from './CEventosRtcE112130V100GPerecimento';

/**
 * Detalhes do Evento
 */
export class CEventosRtcE112130V100DetEvento {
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
     * Informações por item da Nota de Fornecimento
     */
    public gPerecimento?: CEventosRtcE112130V100GPerecimento;

    /**
     * Creates a new schema-backed CEventosRtcE112130V100DetEvento instance.
     * Schema context: Detalhes do Evento
     * @param props - Initial schema-backed values used to populate the instance.
     */
    public constructor(props?: CEventosRtcE112130V100DetEvento) {
        this["@class"] = ".CEventosRtcE112130V100DetEvento";


        if (props) {

            assignSchemaProperties(this, props, ["cOrgaoAutor", "verAplic"]);
        	this.gPerecimento = (props.gPerecimento) ? new CEventosRtcE112130V100GPerecimento(props.gPerecimento): undefined;
        }
    }
}
