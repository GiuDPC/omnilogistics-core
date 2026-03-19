import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  PositionLog,
  PositionLogDocument,
} from '../../../shared/infrastructure/schemas/position-log.schema';

@Injectable()
export class MongoPositionRepository {
  constructor(
    @InjectModel(PositionLog.name)
    private positionModel: Model<PositionLogDocument>,
  ) {}

  async savePosition(
    driverId: string,
    lat: number,
    lng: number,
    h3Index: string,
  ): Promise<void> {
    const newLog = new this.positionModel({
      driverId,
      latitude: lat,
      longitude: lng,
      h3Index,
    });
    await newLog.save();
  }

  async findLatestByDriver(driverId: string): Promise<PositionLog | null> {
    return this.positionModel
      .findOne({ driverId })
      .sort({ createdAt: -1 })
      .exec();
  }

  async findNearbyDrivers(h3Index: string): Promise<PositionLog[]> {
    return this.positionModel.find({ h3Index }).limit(20).exec();
  }
}
