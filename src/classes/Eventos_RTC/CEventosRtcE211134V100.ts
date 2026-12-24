import { CEventosRtcE211134V100DetEvento } from './CEventosRtcE211134V100DetEvento';

/**
 * Runtime class for CEventosRtcE211134V100.
 */
export class CEventosRtcE211134V100 {
    /**
     * Runtime class discriminator.
     */
    public "@class"?: string;

    /**
     * Detalhes do Evento
     */
    public detEvento?: CEventosRtcE211134V100DetEvento;

    /**
     * Creates a new schema-backed CEventosRtcE211134V100 instance.
     * Schema context: Runtime class for CEventosRtcE211134V100.
     * @param props - Initial schema-backed values used to populate the instance.
     */
    public constructor(props?: CEventosRtcE211134V100) {
        this["@class"] = ".CEventosRtcE211134V100";


        if (props) {

        	this.detEvento = (props.detEvento) ? new CEventosRtcE211134V100DetEvento(props.detEvento): undefined;
        }
    }
}
