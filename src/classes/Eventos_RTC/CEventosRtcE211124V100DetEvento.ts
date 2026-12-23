import { assignSchemaProperties } from '../../canonical/shared/assign-schema-properties';
import { CEventosRtcE211124V100GPerecimento } from './CEventosRtcE211124V100GPerecimento';

/**
 * Detalhes do Evento
 */
export class CEventosRtcE211124V100DetEvento {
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
     * Informações por item da Nota de Aquisição
     */
    public gPerecimento?: CEventosRtcE211124V100GPerecimento;

    /**
     * Creates a new schema-backed CEventosRtcE211124V100DetEvento instance.
     * Schema context: Detalhes do Evento
     * @param props - Initial schema-backed values used to populate the instance.
     */
    public constructor(props?: CEventosRtcE211124V100DetEvento) {
        this["@class"] = ".CEventosRtcE211124V100DetEvento";


        if (props) {

            assignSchemaProperties(this, props, ["cOrgaoAutor", "verAplic"]);
        	this.gPerecimento = (props.gPerecimento) ? new CEventosRtcE211124V100GPerecimento(props.gPerecimento): undefined;
        }
    }
}
