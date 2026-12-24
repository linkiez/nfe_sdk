import { assignSchemaProperties } from '../../canonical/shared/assign-schema-properties';
/**
 * Runtime class for CEventosRtcE211110V100GibsCredPres.
 */
export class CEventosRtcE211110V100GibsCredPres {
    /**
     * Runtime class discriminator.
     */
    public "@class"?: string;

    /**
     * Schema property p Cred Pres.
     */
    public pCredPres?: unknown;
    /**
     * Schema property v Cred Pres.
     */
    public vCredPres?: unknown;

    /**
     * Creates a new schema-backed CEventosRtcE211110V100GibsCredPres instance.
     * Schema context: Runtime class for CEventosRtcE211110V100GibsCredPres.
     * @param props - Initial schema-backed values used to populate the instance.
     */
    public constructor(props?: CEventosRtcE211110V100GibsCredPres) {
        this["@class"] = ".CEventosRtcE211110V100GibsCredPres";


        if (props) {

            assignSchemaProperties(this, props, ["pCredPres", "vCredPres"]);
        }
    }
}
