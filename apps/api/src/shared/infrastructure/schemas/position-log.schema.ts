import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type PositionLogDocument = HydratedDocument<PositionLog>;

@Schema({ timestamps: true })
export class PositionLog {
  @Prop({ required: true, index: true })
  driverId: string;

  @Prop({ required: true })
  latitude: number;

  @Prop({ required: true })
  longitude: number;

  @Prop({ required: true, index: true })
  h3Index: string;
}

export const PositionLogSchema = SchemaFactory.createForClass(PositionLog);
PositionLogSchema.index({ driverId: 1, createdAt: -1 });
