import { assignSchemaProperties } from '../../canonical/shared/assign-schema-properties';
import { CEventosRtcE112120V100GConsumo } from './CEventosRtcE112120V100GConsumo';

/**
 * Detalhes do Evento
 */
export class CEventosRtcE112120V100DetEvento {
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
     * Informações por item da NF-e de importação. Nota: a quantidade de ocorrências não pode ser maior que a quantidade de itens da NF-e de aquisição
     */
    public gConsumo?: CEventosRtcE112120V100GConsumo;

    /**
     * Creates a new schema-backed CEventosRtcE112120V100DetEvento instance.
     * Schema context: Detalhes do Evento
     * @param props - Initial schema-backed values used to populate the instance.
     */
    public constructor(props?: CEventosRtcE112120V100DetEvento) {
        this["@class"] = ".CEventosRtcE112120V100DetEvento";


        if (props) {

            assignSchemaProperties(this, props, ["cOrgaoAutor", "verAplic"]);
        	this.gConsumo = (props.gConsumo) ? new CEventosRtcE112120V100GConsumo(props.gConsumo): undefined;
        }
    }
}
