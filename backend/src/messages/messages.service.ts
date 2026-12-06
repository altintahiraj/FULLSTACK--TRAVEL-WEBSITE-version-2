import { Injectable, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MessageEntity } from './entity/message.entity';
import { CreateMessageDto } from './dto/message.dto';
import { SendEmailService } from '../send-email/send-email.service';

@Injectable()
export class MessagesService {
  private readonly logger = new Logger(MessagesService.name);

  constructor(
    @InjectRepository(MessageEntity)
    private messagesRepository: Repository<MessageEntity>,
    private sendEmailService: SendEmailService,
  ) {}

  public async create(dto: CreateMessageDto): Promise<MessageEntity> {
    const msg = this.messagesRepository.create(dto);
    const saved = await this.messagesRepository.save(msg);
    try {
      await this.sendEmailService.sendContactFormNotification(dto);
    } catch (e) {
      this.logger.warn(`Contact saved (id=${saved.id}) but notification email failed: ${e instanceof Error ? e.message : e}`);
    }
    return saved;
  }

  public async findAll(): Promise<MessageEntity[]> {
    return this.messagesRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  public async findOne(id: number): Promise<MessageEntity> {
    const msg = await this.messagesRepository.findOne({ where: { id } });
    if (!msg) throw new HttpException('Message not found', HttpStatus.NOT_FOUND);
    return msg;
  }

  public async updateStatus(id: number, status: string): Promise<MessageEntity> {
    const msg = await this.findOne(id);
    msg.status = status;
    return this.messagesRepository.save(msg);
  }

  public async remove(id: number): Promise<void> {
    const msg = await this.findOne(id);
    await this.messagesRepository.remove(msg);
  }

  public async getStats(): Promise<any> {
    const total = await this.messagesRepository.count();
    const newCount = await this.messagesRepository.count({ where: { status: 'new' } });
    const replied = await this.messagesRepository.count({ where: { status: 'replied' } });
    return { total, new: newCount, replied, read: total - newCount - replied };
  }
}
