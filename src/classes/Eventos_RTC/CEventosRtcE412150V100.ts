import { CEventosRtcE412150V100DetEvento } from './CEventosRtcE412150V100DetEvento';

/**
 * Runtime class for CEventosRtcE412150V100.
 */
export class CEventosRtcE412150V100 {
    /**
     * Runtime class discriminator.
     */
    public "@class"?: string;

    /**
     * Detalhes do Evento
     */
    public detEvento?: CEventosRtcE412150V100DetEvento;

    /**
     * Creates a new schema-backed CEventosRtcE412150V100 instance.
     * Schema context: Runtime class for CEventosRtcE412150V100.
     * @param props - Initial schema-backed values used to populate the instance.
     */
    public constructor(props?: CEventosRtcE412150V100) {
        this["@class"] = ".CEventosRtcE412150V100";


        if (props) {

        	this.detEvento = (props.detEvento) ? new CEventosRtcE412150V100DetEvento(props.detEvento): undefined;
        }
    }
}
