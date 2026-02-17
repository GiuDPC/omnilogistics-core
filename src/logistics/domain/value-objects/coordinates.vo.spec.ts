import { Coordinates } from './coordinates.vo';

describe('Coordinates Value Object', () => {
  it('should create valid coordinates', () => {
    const c = new Coordinates(10.4806, -66.9036); // Caracas
    expect(c.latitude).toBe(10.4806);
    expect(c.h3Index).toBeDefined(); // Debe generar el índice
  });

  it('should throw error on invalid latitude', () => {
    expect(() => new Coordinates(91, 0)).toThrow('Invalid latitude');
  });
});
