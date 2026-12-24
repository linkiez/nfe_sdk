import type { SigningContext } from '../../signing/contracts.js';
import type { RequestExecutor } from '../../transport/request-executor.js';

/** Environment an event is registered in. */
export type RtcEventEnvironment = 'homologation' | 'production';

/** Author of the event: `1` issuer of the note, `2` recipient. */
export type RtcEventAuthorType = '1' | '2';

/** Events of NT 2026.011 known by the SDK. */
export type RtcEventCode =
  | '110001'
  | '112110'
  | '112130'
  | '112140'
  | '112150'
  | '112160'
  | '211110'
  | '211114'
  | '211118'
  | '211122'
  | '211124'
  | '211128'
  | '211130'
  | '211134'
  | '211150'
  | '211154'
  | '211158'
  | '211190';

/** Rules of one event of NT 2026.011. */
export interface RtcEventDefinition {
  /** Authors the event accepts. */
  readonly authors: readonly RtcEventAuthorType[];
  /** Who registers it: SEFAZ Virtual RS or the Ambiente Nacional. */
  readonly authorizer: 'AN' | 'SVRS';
  /** Whether a 110001 may cancel it. */
  readonly cancellable: boolean;
  /** Text fixed for `descEvento`. */
  readonly description: string;
  /** First day in homologation (`YYYY-MM-DD`); `null` when it was already in force. */
  readonly homologationFrom: string | null;
  /**
   * Day the published layout stops being accepted because the technical note adds a mandatory
   * field whose schema is not published yet; `null` when nothing is known to replace it.
   */
  readonly layoutReplacedFrom: {
    readonly homologation: string;
    readonly production: string;
  } | null;
  /** First day in production (`YYYY-MM-DD`); `null` when it was already in force. */
  readonly productionFrom: string | null;
  /** Whether the official XSD was published. */
  readonly schema: boolean;
}

/** Quantity of the item the event refers to. */
export interface RtcEventStock {
  /** Credit to reverse (112130). */
  readonly creditReversal?: { readonly vCbs: string; readonly vIbs: string };
  /** Quantity with up to 4 decimals, dot as separator. */
  readonly quantity: string;
  readonly unit: string;
}

/** Rate and value of a presumed credit. */
export interface RtcEventPresumedCreditTax {
  readonly rate: string;
  readonly value: string;
}

/** Values of one item; each event reads its own subset. */
export interface RtcEventItem {
  readonly nItem: number;
  readonly presumedCredit?: {
    readonly cbs?: RtcEventPresumedCreditTax;
    readonly code: string;
    readonly ibs?: RtcEventPresumedCreditTax;
    readonly vBc: string;
  };
  readonly stock?: RtcEventStock;
  readonly vCbs?: string;
  readonly vIbs?: string;
}

/** Data typed for an event; each event reads its own subset. */
export interface RtcEventDetails {
  /** Answer of 211128 and 211134. */
  readonly accepted?: boolean;
  /** Event canceled by 110001. */
  readonly canceledEventCode?: RtcEventCode;
  /** Protocol of the event canceled by 110001. */
  readonly canceledProtocol?: string;
  /** New expected delivery date (112150), `YYYY-MM-DD`. */
  readonly deliveryDate?: string;
  readonly items?: readonly RtcEventItem[];
}

/** Fields that make up `detEvento`. */
export interface RtcDetEventoInput {
  /** Version of the issuing application (`verAplic`, 1 to 20 characters). */
  readonly applicationVersion: string;
  readonly authorType: RtcEventAuthorType;
  /** IBGE code of the state of the author (`cOrgaoAutor`). */
  readonly authorUF: string;
  readonly details: RtcEventDetails;
  readonly eventCode: RtcEventCode;
}

/** One event to register. */
export interface RtcEventInput extends RtcDetEventoInput {
  readonly accessKey: string;
  /** CNPJ (14 characters) or CPF (11 digits) of the author. */
  readonly authorTaxId: string;
  readonly batchId?: string;
  readonly environment: RtcEventEnvironment;
  /** ISO 8601 date and time with offset. */
  readonly eventDateTime: string;
  /** Sequence of the event; a cancellation repeats the one of the canceled event. */
  readonly sequence: number;
  readonly signingContext: SigningContext;
}

/** Collaborators of `submitRtcEvent`. */
export interface RtcEventDependencies {
  /** mTLS executor; mandatory in production. */
  readonly requestExecutor?: RequestExecutor;
  readonly timeoutMs?: number;
  /** Folder with the `e<code>_v1.00.xsd` files; defaults to `xsd/Eventos_RTC` of the process. */
  readonly xsdDir?: string;
}

/** Answer of the registration of an event. */
export interface RtcEventOutcome {
  /** `uncertain` means the answer was lost: send it again with the same sequence. */
  readonly classification: 'registered' | 'rejected' | 'uncertain';
  /** `procEventoNFe`, only when registered. */
  readonly processedXml?: string;
  readonly protocol?: string;
  readonly reason?: string;
  readonly registeredAt?: string;
  readonly signedXml: string;
  readonly statusCode?: string;
}
