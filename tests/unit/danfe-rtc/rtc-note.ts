import { DOMParser } from '@xmldom/xmldom';
import {
  xmlNode,
  type XmlNode,
} from '../../../src/canonical/danfe/rtc/xml-node';
import {
  rtcNfeProcFixture,
  type RtcNfeProcOptions,
} from '../../integration/danfe/rtc-nfe-proc-fixture';

/** `infNFe` of a synthetic note with IBS/CBS. */
export function rtcNote(options?: RtcNfeProcOptions): XmlNode {
  const document = new DOMParser().parseFromString(
    rtcNfeProcFixture(options),
    'application/xml',
  );

  return xmlNode(document.documentElement).at('NFe', 'infNFe');
}
