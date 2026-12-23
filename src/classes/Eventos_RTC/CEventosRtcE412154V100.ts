import { CEventosRtcE412154V100DetEvento } from './CEventosRtcE412154V100DetEvento';

/**
 * Runtime class for CEventosRtcE412154V100.
 */
export class CEventosRtcE412154V100 {
    /**
     * Runtime class discriminator.
     */
    public "@class"?: string;

    /**
     * Detalhes do Evento
     */
    public detEvento?: CEventosRtcE412154V100DetEvento;

    /**
     * Creates a new schema-backed CEventosRtcE412154V100 instance.
     * Schema context: Runtime class for CEventosRtcE412154V100.
     * @param props - Initial schema-backed values used to populate the instance.
     */
    public constructor(props?: CEventosRtcE412154V100) {
        this["@class"] = ".CEventosRtcE412154V100";


        if (props) {

        	this.detEvento = (props.detEvento) ? new CEventosRtcE412154V100DetEvento(props.detEvento): undefined;
        }
    }
}
