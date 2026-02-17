import { Injectable } from '@nestjs/common';
import { Coordinates } from '../../domain/value-objects/coordinates.vo';
import { Money } from '../../domain/value-objects/money.vo';
import { Currency } from '../../domain/value-objects/currency.enum';
import { RequestRideDto } from '../dtos/request-ride.dto';

@Injectable()
export class RequestRideUseCase {
  async execute(dto: RequestRideDto) {
    const origin = new Coordinates(dto.originLat, dto.originLng);
    const destination = new Coordinates(dto.destLat, dto.destLng);

    const basePrice = new Money(5.0, Currency.USD);

    const ride = {
      id: Math.random().toString(36).substring(7),
      passengerId: dto.passengerId,
      origin: origin.h3Index,
      destination: destination.h3Index,
      price: basePrice,
      status: 'REQUESTED',
    };

    return {
      success: true,
      data: ride,
      message: 'Conductor buscando...',
    };
  }
}
