import { assignSchemaProperties } from '../../canonical/shared/assign-schema-properties';
import { TEventosRtcTiposBasicoV103CodMunIbge } from '../../types/Eventos_RTC/TEventosRtcTiposBasicoV103CodMunIbge';

import { TEventosRtcTiposBasicoV103DateTimeUtc } from '../../types/Eventos_RTC/TEventosRtcTiposBasicoV103DateTimeUtc';

import { TEventosRtcTiposBasicoV103Uf } from '../../types/Eventos_RTC/TEventosRtcTiposBasicoV103Uf';

export abstract class ECT_Evento {
    /**
     * Runtime class discriminator.
     */
    public "@class"?: string;

    /**
     * Data e Hora, formato UTC (AAAA-MM-DDThh:mm:ssTZD, onde TZD = +hh:mm ou -hh:mm)
     */
    public dhPostagem?: TEventosRtcTiposBasicoV103DateTimeUtc;
    /**
     * Tipo Sigla da UF
     */
    public UFAgencia?: TEventosRtcTiposBasicoV103Uf;
    /**
     * Tipo Código do Município da tabela do IBGE
     */
    public cMunAgencia?: TEventosRtcTiposBasicoV103CodMunIbge;

    /**
     * Creates a new schema-backed GeneratedClass instance.
     * Schema context: Runtime class for ECT_Evento.
     * @param props - Initial schema-backed values used to populate the instance.
     */
    public constructor(props?: ECT_Evento) {
        this["@class"] = ".ECT_Evento";


        if (props) {

            assignSchemaProperties(this, props, ["dhPostagem", "UFAgencia", "cMunAgencia"]);
        }
    }
}
