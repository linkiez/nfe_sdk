import { assignSchemaProperties } from '../../canonical/shared/assign-schema-properties';
/**
 * Detalhes do Evento
 */
export class CEventosRtcE112150V100DetEvento {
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
     * Data da previsão de entrega ou disponibilização do bem. Formato: "AAAA-MM-DD"
     */
    public dPrevEntrega?: unknown;

    /**
     * Creates a new schema-backed CEventosRtcE112150V100DetEvento instance.
     * Schema context: Detalhes do Evento
     * @param props - Initial schema-backed values used to populate the instance.
     */
    public constructor(props?: CEventosRtcE112150V100DetEvento) {
        this["@class"] = ".CEventosRtcE112150V100DetEvento";


        if (props) {

            assignSchemaProperties(this, props, ["cOrgaoAutor", "verAplic", "dPrevEntrega"]);
        }
    }
}
