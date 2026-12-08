import { layoutDanfeItemDescription } from '../../src/canonical/danfe/danfe-item-description';

// One unit per character, twenty units per line.
const fits = (line: string) => line.length <= 20;

describe('layoutDanfeItemDescription', () => {
  it('starts the additional information on a new line, marked as light', () => {
    const layout = layoutDanfeItemDescription(
      'CHAPA 3MM',
      'ARRUELA 7120',
      fits,
    );

    expect(layout.lines).toEqual([
      { text: 'CHAPA 3MM', light: false },
      { text: 'ARRUELA 7120', light: true },
    ]);
    expect(layout.text.startsWith('CHAPA 3MM ')).toBe(true);
    expect(layout.text.endsWith(' ARRUELA 7120')).toBe(true);
  });

  it('keeps the wrapped lines of both parts apart', () => {
    const layout = layoutDanfeItemDescription(
      'CHAPA B.CARB 3,00MM 1/8',
      'BASE DA TRAVA DE VOLANTE 7120',
      fits,
    );

    expect(layout.lines).toEqual([
      { text: 'CHAPA B.CARB 3,00MM', light: false },
      { text: '1/8', light: false },
      { text: 'BASE DA TRAVA DE', light: true },
      { text: 'VOLANTE 7120', light: true },
    ]);
  });

  it('breaks without a filler when the description already fills the line', () => {
    const layout = layoutDanfeItemDescription('CHAPA DE ACO CARBON', 'A', fits);

    expect(layout.text).toBe('CHAPA DE ACO CARBON A');
    expect(layout.lines).toEqual([
      { text: 'CHAPA DE ACO CARBON', light: false },
      { text: 'A', light: true },
    ]);
  });

  it('collapses line breaks and repeated spaces', () => {
    const layout = layoutDanfeItemDescription(
      'CHAPA  3MM',
      'ARRUELA\n7120',
      fits,
    );

    expect(layout.lines).toEqual([
      { text: 'CHAPA 3MM', light: false },
      { text: 'ARRUELA 7120', light: true },
    ]);
  });

  it('lays out a description alone with no light line', () => {
    expect(layoutDanfeItemDescription('CHAPA 3MM', '', fits)).toEqual({
      text: 'CHAPA 3MM',
      lines: [{ text: 'CHAPA 3MM', light: false }],
    });
  });
});
