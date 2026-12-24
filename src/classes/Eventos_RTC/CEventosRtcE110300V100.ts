import { CEventosRtcE110300V100DetEvento } from './CEventosRtcE110300V100DetEvento';

/**
 * Runtime class for CEventosRtcE110300V100.
 */
export class CEventosRtcE110300V100 {
    /**
     * Runtime class discriminator.
     */
    public "@class"?: string;

    /**
     * Schema XML de validação do Evento de Vinculação da Transação de Pagamento no DF-e (110300)
     */
    public detEvento?: CEventosRtcE110300V100DetEvento;

    /**
     * Creates a new schema-backed CEventosRtcE110300V100 instance.
     * Schema context: Runtime class for CEventosRtcE110300V100.
     * @param props - Initial schema-backed values used to populate the instance.
     */
    public constructor(props?: CEventosRtcE110300V100) {
        this["@class"] = ".CEventosRtcE110300V100";


        if (props) {

        	this.detEvento = (props.detEvento) ? new CEventosRtcE110300V100DetEvento(props.detEvento): undefined;
        }
    }
}
