import { latLngToCell } from 'h3-js';

export class Coordinates {
  public readonly h3Index: string;

  constructor(
    public readonly latitude: number,
    public readonly longitude: number,
  ) {
    if (latitude < -90 || latitude > 90) throw new Error('Invalid latitude');
    if (longitude < -180 || longitude > 180)
      throw new Error('Invalid longitude');

    this.h3Index = latLngToCell(latitude, longitude, 9);
  }
}
