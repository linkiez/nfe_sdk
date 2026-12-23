/** One field of a DANFE box: gray label above its value. */
export interface DanfeField {
  readonly label: string;
  readonly value: string;
  /** Relative width in its row. */
  readonly width: number;
  readonly align?: 'left' | 'right';
}

/** One titled block of the DANFE, made of rows of fields. */
export interface DanfeSection {
  readonly title: string;
  readonly rows: readonly (readonly DanfeField[])[];
}

/** Label and value of one line of a cell; the label is drawn in gray. */
export interface DanfeCellLine {
  readonly label: string;
  readonly value: string;
}

/** One product line of the DANFE. */
export interface DanfeItem {
  readonly description: string;
  readonly additionalInfo: string;
  /** Codes printed at the foot of the description: product, NCM and `cClassTrib`. */
  readonly codes: string;
  /** CST or CSOSN, CFOP and CST of IBS/CBS. */
  readonly situation: readonly DanfeCellLine[];
  readonly quantity: string;
  readonly unit: string;
  /** Commercial unit price and total, with IBS, CBS and IS when they are part of the price. */
  readonly unitPrice: string;
  readonly total: string;
  readonly bases: readonly DanfeCellLine[];
  readonly rates: readonly DanfeCellLine[];
  readonly amounts: readonly DanfeCellLine[];
}

/** Everything drawn on the DANFE of NT 2026.010, already formatted. */
export interface DanfeModel {
  readonly accessKey: string;
  readonly number: string;
  readonly series: string;
  /** `0` incoming, `1` outgoing. */
  readonly direction: string;
  readonly homologation: boolean;
  readonly issuer: {
    readonly name: string;
    readonly lines: readonly string[];
  };
  /** Receipt stub: recipient, date and total. */
  readonly receipt: string;
  /** Operation nature, protocol, registrations and tax regime. */
  readonly identification: readonly (readonly DanfeField[])[];
  /** Blocks between the header and the products, in printing order. */
  readonly sections: readonly DanfeSection[];
  readonly items: readonly DanfeItem[];
  readonly additionalInfo: readonly string[];
  /** QR Code content, when the XML has it. */
  readonly qrCode: string;
}
