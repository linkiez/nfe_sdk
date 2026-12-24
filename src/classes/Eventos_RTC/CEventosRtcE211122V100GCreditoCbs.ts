import { assignSchemaProperties } from '../../canonical/shared/assign-schema-properties';
/**
 * Informações de crédito de CBS
 */
export class CEventosRtcE211122V100GCreditoCbs {
    /**
     * Runtime class discriminator.
     */
    public "@class"?: string;

    /**
     * Valor da solicitação de crédito a ser apropriado de CBS, correspondente ao valor das contribuições PIS/COFINS que tenham incidido sobre o respectivo item sendo objeto de devolução
     */
    public vCredCBS?: unknown;

    /**
     * Creates a new schema-backed CEventosRtcE211122V100GCreditoCbs instance.
     * Schema context: Informações de crédito de CBS
     * @param props - Initial schema-backed values used to populate the instance.
     */
    public constructor(props?: CEventosRtcE211122V100GCreditoCbs) {
        this["@class"] = ".CEventosRtcE211122V100GCreditoCbs";


        if (props) {

            assignSchemaProperties(this, props, ["vCredCBS"]);
        }
    }
}
