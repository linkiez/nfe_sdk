import { assignSchemaProperties } from '../../canonical/shared/assign-schema-properties';
import { CEventosRtcE211140V100GConsumoComb } from './CEventosRtcE211140V100GConsumoComb';

/**
 * Detalhes do Evento
 */
export class CEventosRtcE211140V100DetEvento {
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
     * Informações de consumo de combustíveis
     */
    public gConsumoComb?: CEventosRtcE211140V100GConsumoComb;

    /**
     * Creates a new schema-backed CEventosRtcE211140V100DetEvento instance.
     * Schema context: Detalhes do Evento
     * @param props - Initial schema-backed values used to populate the instance.
     */
    public constructor(props?: CEventosRtcE211140V100DetEvento) {
        this["@class"] = ".CEventosRtcE211140V100DetEvento";


        if (props) {

            assignSchemaProperties(this, props, ["cOrgaoAutor", "verAplic"]);
        	this.gConsumoComb = (props.gConsumoComb) ? new CEventosRtcE211140V100GConsumoComb(props.gConsumoComb): undefined;
        }
    }
}
