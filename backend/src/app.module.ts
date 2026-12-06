import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { AuthModule } from './auth/auth.module';
import { SendEmailModule } from './send-email/send-email.module';
import { UsersModule } from './users/users.module';
import { DestinationsModule } from './destinations/destinations.module';
import { BookingsModule } from './bookings/bookings.module';
import { MessagesModule } from './messages/messages.module';
import { AiPlannerModule } from './ai-planner/ai-planner.module';

import { UserEntity } from './users/entity/user.entity';
import { DestinationEntity } from './destinations/entity/destination.entity';
import { BookingEntity } from './bookings/entity/booking.entity';
import { MessageEntity } from './messages/entity/message.entity';

@Module({
  imports: [
    // ✅ KJO eshte pjesa kryesore per .env
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'mysql',
        ...(configService.get<string>('DATABASE_URL') ? { url: configService.get<string>('DATABASE_URL') } : {
          host: configService.get<string>('DB_HOST'),
          port: Number(configService.get<string>('DB_PORT')),
          username: configService.get<string>('DB_USERNAME'),
          password: configService.get<string>('DB_PASSWORD'),
          database: configService.get<string>('DB_NAME'),
        }),
        entities: [UserEntity, DestinationEntity, BookingEntity, MessageEntity],
        synchronize: process.env.NODE_ENV !== 'production',
      }),
      inject: [ConfigService],
    }),
    SendEmailModule,
    AuthModule,
    UsersModule,
    DestinationsModule,
    BookingsModule,
    MessagesModule,
    AiPlannerModule,
  ],
})
export class AppModule {}
