import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

@Module({
  imports: [
    MongooseModule.forRoot('mongodb://localhost:27017/nexus_telemetry'),
  ],
  exports: [MongooseModule],
})
export class MongoPersistenceModule {}
