import {
  calculateInvoice,
  pickFee,
  roundHalfAwayFromZero,
  defaultFeeLadder,
} from "./invoice";

describe("Invoice Calculation Logic", () => {
  test("should calculate correct fee from ladder", () => {
    expect(pickFee(0, defaultFeeLadder)).toBe(20);
    expect(pickFee(600, defaultFeeLadder)).toBe(35);
    expect(pickFee(1500, defaultFeeLadder)).toBe(50);
  });

  test("should round correctly (half away from zero)", () => {
    expect(roundHalfAwayFromZero(1.005)).toBe(1.01);
    expect(roundHalfAwayFromZero(2.004)).toBe(2.0);
    expect(roundHalfAwayFromZero(-1.005)).toBe(-1.01);
  });

  test("should calculate invoice totals accurately", () => {
    const result = calculateInvoice(1000, 0.18);
    expect(result.subtotal).toBeCloseTo(1000.0);
    expect(result.fee).toBe(50);
    expect(result.tax).toBeCloseTo(180.0);
    expect(result.total).toBeCloseTo(1230.0);
  });

  test("should include rounding difference when applicable", () => {
    const result = calculateInvoice(333.3333, 0.18);
    expect(result.rounding).toBeCloseTo(0, 2);
  });
});
