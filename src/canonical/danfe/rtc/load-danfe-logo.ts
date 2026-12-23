/**
 * Reads the bytes of the issuer logo.
 *
 * @param source - Image data URI or `http(s)` URL.
 * @returns The image bytes.
 * @throws {Error} When the URL does not answer with the image.
 * @example
 * ```ts
 * const bytes = await loadDanfeLogo('data:image/png;base64,iVBORw0KGgo=');
 * ```
 */
export async function loadDanfeLogo(source: string): Promise<Uint8Array> {
  if (source.startsWith('data:')) {
    return Buffer.from(source.slice(source.indexOf(',') + 1), 'base64');
  }
  const response = await fetch(source);
  if (!response.ok) {
    throw new Error(`The DANFE logo could not be loaded (${response.status}).`);
  }

  return new Uint8Array(await response.arrayBuffer());
}
