import { assignSchemaProperties } from '../../canonical/shared/assign-schema-properties';
import { CEventosRtcE112120V100GControleEstoque } from './CEventosRtcE112120V100GControleEstoque';

/**
 * Informações por item da NF-e de importação. Nota: a quantidade de ocorrências não pode ser maior que a quantidade de itens da NF-e de aquisição
 */
export class CEventosRtcE112120V100GConsumo {
    /**
     * Runtime class discriminator.
     */
    public "@class"?: string;

    /**
     * Valor do IBS correspondente à quantidade que não atendeu aos requisitos para a conversão em isenção
     */
    public vIBS?: unknown;
    /**
     * Valor do CBS correspondente à quantidade que não atendeu aos requisitos para a conversão em isenção
     */
    public vCBS?: unknown;
    /**
     * Informações de quantidade de estoque influenciadas pelo evento
     */
    public gControleEstoque?: CEventosRtcE112120V100GControleEstoque;

    /**
     * Creates a new schema-backed CEventosRtcE112120V100GConsumo instance.
     * Schema context: Informações por item da NF-e de importação. Nota: a quantidade de ocorrências não pode ser maior que a quantidade de itens da NF-e de aquisição
     * @param props - Initial schema-backed values used to populate the instance.
     */
    public constructor(props?: CEventosRtcE112120V100GConsumo) {
        this["@class"] = ".CEventosRtcE112120V100GConsumo";


        if (props) {

            assignSchemaProperties(this, props, ["vIBS", "vCBS"]);
        	this.gControleEstoque = (props.gControleEstoque) ? new CEventosRtcE112120V100GControleEstoque(props.gControleEstoque): undefined;
        }
    }
}
