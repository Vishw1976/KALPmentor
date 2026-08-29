import { generateSequenceNumber } from '../../src/utils/generateSequenceNumber.js';

describe('Sequential Number Generator Tests', () => {
  it('generates sequential PO numbers with current year and zero padding', async () => {
    const currentYear = new Date().getFullYear();
    const po1 = await generateSequenceNumber('PO');
    const po2 = await generateSequenceNumber('PO');

    expect(po1).toMatch(new RegExp(`^PO-${currentYear}-\\d{6}$`));
    expect(po2).toMatch(new RegExp(`^PO-${currentYear}-\\d{6}$`));
    expect(po1).toBe(`PO-${currentYear}-000001`);
    expect(po2).toBe(`PO-${currentYear}-000002`);
  });

  it('generates independent sequential INV numbers', async () => {
    const currentYear = new Date().getFullYear();
    const inv1 = await generateSequenceNumber('INV');
    const inv2 = await generateSequenceNumber('INV');

    expect(inv1).toBe(`INV-${currentYear}-000001`);
    expect(inv2).toBe(`INV-${currentYear}-000002`);
  });
});
