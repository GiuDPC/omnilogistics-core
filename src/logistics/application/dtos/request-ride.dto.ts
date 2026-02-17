import { IsNumber, IsString } from 'class-validator';

export class RequestRideDto {
  @IsString()
  passengerId: string;

  @IsNumber()
  originLat: number;

  @IsNumber()
  originLng: number;

  @IsNumber()
  destLat: number;

  @IsNumber()
  destLng: number;
}
