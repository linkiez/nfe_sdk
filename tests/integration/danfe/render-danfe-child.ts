/**
 * Renders the XML read from stdin and writes the PDF to stdout. It runs in its own Node process
 * because the drawer is ESM-only and Jest does not load it in its own module registry.
 */
import { renderNFeDANFE } from '../../../src/index';

async function main(): Promise<void> {
  const chunks: Buffer[] = [];
  for await (const chunk of process.stdin) chunks.push(chunk as Buffer);
  const pdf = await renderNFeDANFE({
    authorizedXml: Buffer.concat(chunks).toString('utf8'),
  });
  process.stdout.write(pdf);
}

void main();
