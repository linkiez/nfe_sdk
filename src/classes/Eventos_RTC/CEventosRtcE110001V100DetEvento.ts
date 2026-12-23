import { assignSchemaProperties } from '../../canonical/shared/assign-schema-properties';
/**
 * Informações do Cancelamento de Evento
 */
export class CEventosRtcE110001V100DetEvento {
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
     * Informar o número do Protocolo de Autorização do Evento a ser cancelado
     */
    public nProtEvento?: unknown;

    /**
     * Creates a new schema-backed CEventosRtcE110001V100DetEvento instance.
     * Schema context: Informações do Cancelamento de Evento
     * @param props - Initial schema-backed values used to populate the instance.
     */
    public constructor(props?: CEventosRtcE110001V100DetEvento) {
        this["@class"] = ".CEventosRtcE110001V100DetEvento";


        if (props) {

            assignSchemaProperties(this, props, ["cOrgaoAutor", "verAplic", "nProtEvento"]);
        }
    }
}
