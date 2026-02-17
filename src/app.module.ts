import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './shared/infrastructure/persistence/prisma.module';
import { MongoPersistenceModule } from './shared/infrastructure/mongo.module';
import { SecurityModule } from './shared/infrastructure/security.module';
import { QueueModule } from './shared/infrastructure/queue.module';
import { TripCompletionWorker } from './logistics/infrastructure/jobs/trip-completion.worker';
import { TripNotificationService } from './logistics/application/services/trip-notification.service';
import { TestController } from './logistics/infrastructure/http/test.controller';
import { AIModule } from './logistics/infrastructure/ai.module';
import { TrackingModule } from './logistics/infrastructure/websockets/tracking.module';
import { HealthController } from './logistics/infrastructure/http/health.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    MongoPersistenceModule,
    SecurityModule,
    QueueModule,
    AIModule,
    TrackingModule,
  ],
  controllers: [TestController, HealthController],
  providers: [TripNotificationService, TripCompletionWorker],
})
export class AppModule {}
