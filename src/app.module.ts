import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './shared/infrastructure/persistence/prisma.module';
import { MongoPersistenceModule } from './shared/infrastructure/mongo.module';
import { SecurityModule } from './shared/infrastructure/security.module';
import { QueueModule } from './shared/infrastructure/queue.module';
import { TripCompletionWorker } from './logistics/infrastructure/jobs/trip-completion.worker';
import { TripNotificationService } from './logistics/application/services/trip-notification.service';
import { TestController } from './logistics/infrastructure/http/test.controller';
import { ComplaintController } from './logistics/infrastructure/http/complaint.controller';
import { AdminController } from './logistics/infrastructure/http/admin.controller';
import { TripController } from './logistics/infrastructure/http/trip.controller';
import { TrackingModule } from './logistics/infrastructure/websockets/tracking.module';
import { HealthController } from './logistics/infrastructure/http/health.controller';
import { AuthController } from './logistics/infrastructure/http/auth.controller';
import { SeedController } from './logistics/infrastructure/http/seed.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    MongoPersistenceModule,
    SecurityModule,
    QueueModule,
    TrackingModule,
  ],
  controllers: [
    TestController,
    HealthController,
    AuthController,
    ComplaintController,
    TripController,
    AdminController,
    SeedController,
  ],
  providers: [TripNotificationService, TripCompletionWorker],
})
export class AppModule {}
