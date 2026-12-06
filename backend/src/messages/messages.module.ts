import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MessagesService } from './messages.service';
import { MessagesController } from './messages.controller';
import { MessageEntity } from './entity/message.entity';
import { SendEmailModule } from '../send-email/send-email.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([MessageEntity]),
    SendEmailModule, // ✔ lidhja me email service
  ],
  controllers: [MessagesController],
  providers: [MessagesService],
})
export class MessagesModule {}