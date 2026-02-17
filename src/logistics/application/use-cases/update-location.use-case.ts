import { Injectable } from '@nestjs/common';
import { Coordinates } from '../../domain/value-objects/coordinates.vo';
import { MongoPositionRepository } from '../../infrastructure/persistence/mongo-position.repository';
import { UpdateLocationDto } from '../dtos/update-location.dto';

@Injectable()
export class UpdateLocationUseCase {
  constructor(private readonly positionRepo: MongoPositionRepository) {}

  async execute(dto: UpdateLocationDto) {
    const coords = new Coordinates(dto.lat, dto.lng);

    await this.positionRepo.savePosition(
      dto.driverId,
      coords.latitude,
      coords.longitude,
      coords.h3Index,
    );

    return { status: 'OK', h3: coords.h3Index };
  }
}
