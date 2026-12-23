import { assignSchemaProperties } from '../../canonical/shared/assign-schema-properties';
/**
 * Detalhes do Evento
 */
export class CEventosRtcE212120V100DetEvento {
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
     * Creates a new schema-backed CEventosRtcE212120V100DetEvento instance.
     * Schema context: Detalhes do Evento
     * @param props - Initial schema-backed values used to populate the instance.
     */
    public constructor(props?: CEventosRtcE212120V100DetEvento) {
        this["@class"] = ".CEventosRtcE212120V100DetEvento";


        if (props) {

            assignSchemaProperties(this, props, ["cOrgaoAutor", "verAplic"]);
        }
    }
}
