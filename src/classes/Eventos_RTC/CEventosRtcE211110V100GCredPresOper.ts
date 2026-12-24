import { assignSchemaProperties } from '../../canonical/shared/assign-schema-properties';
import { CEventosRtcE211110V100GcbsCredPres } from './CEventosRtcE211110V100GcbsCredPres';

import { CEventosRtcE211110V100GibsCredPres } from './CEventosRtcE211110V100GibsCredPres';

/**
 * Informações de crédito presumido por item
 */
export class CEventosRtcE211110V100GCredPresOper {
    /**
     * Runtime class discriminator.
     */
    public "@class"?: string;

    /**
     * Valor da base de cálculo do item
     */
    public vBCCredPres?: unknown;
    /**
     * Código de Classificação do Crédito presumido, conforme tabela cCredPres (Anexo IV)
     */
    public cCredPres?: unknown;
    /**
     * Grupo de Informações do Crédito Presumido do IBS
     */
    public gIBSCredPres?: CEventosRtcE211110V100GibsCredPres;
    /**
     * Grupo de Informações do Crédito Presumido da CBS
     */
    public gCBSCredPres?: CEventosRtcE211110V100GcbsCredPres;

    /**
     * Creates a new schema-backed CEventosRtcE211110V100GCredPresOper instance.
     * Schema context: Informações de crédito presumido por item
     * @param props - Initial schema-backed values used to populate the instance.
     */
    public constructor(props?: CEventosRtcE211110V100GCredPresOper) {
        this["@class"] = ".CEventosRtcE211110V100GCredPresOper";


        if (props) {

            assignSchemaProperties(this, props, ["vBCCredPres", "cCredPres"]);
        	this.gIBSCredPres = (props.gIBSCredPres) ? new CEventosRtcE211110V100GibsCredPres(props.gIBSCredPres): undefined;
        	this.gCBSCredPres = (props.gCBSCredPres) ? new CEventosRtcE211110V100GcbsCredPres(props.gCBSCredPres): undefined;
        }
    }
}
