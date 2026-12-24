import { CEventosRtcE211122V100DetEvento } from './CEventosRtcE211122V100DetEvento';

/**
 * Runtime class for CEventosRtcE211122V100.
 */
export class CEventosRtcE211122V100 {
    /**
     * Runtime class discriminator.
     */
    public "@class"?: string;

    /**
     * Detalhes do Evento
     */
    public detEvento?: CEventosRtcE211122V100DetEvento;

    /**
     * Creates a new schema-backed CEventosRtcE211122V100 instance.
     * Schema context: Runtime class for CEventosRtcE211122V100.
     * @param props - Initial schema-backed values used to populate the instance.
     */
    public constructor(props?: CEventosRtcE211122V100) {
        this["@class"] = ".CEventosRtcE211122V100";


        if (props) {

        	this.detEvento = (props.detEvento) ? new CEventosRtcE211122V100DetEvento(props.detEvento): undefined;
        }
    }
}
