import { Controller, Get, Post, Delete, Param, Body, Patch, UseGuards } from '@nestjs/common';
import { MessagesService } from './messages.service';
import { CreateMessageDto } from './dto/message.dto';
import { JwtAuthGuard, AdminGuard } from '../auth/guards/jwt.guard';

@Controller('messages')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  // Public — anyone can send a message from contact form
  @Post('send')
  public async create(@Body() dto: CreateMessageDto) {
    return this.messagesService.create(dto);
  }

  // Admin only routes
  @Get('all')
  @UseGuards(JwtAuthGuard, AdminGuard)
  public async findAll() {
    return this.messagesService.findAll();
  }

  @Get('stats')
  @UseGuards(JwtAuthGuard, AdminGuard)
  public async getStats() {
    return this.messagesService.getStats();
  }

  @Patch(':id/status')
  @UseGuards(JwtAuthGuard, AdminGuard)
  public async updateStatus(@Param('id') id: number, @Body() body: { status: string }) {
    return this.messagesService.updateStatus(id, body.status);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, AdminGuard)
  public async remove(@Param('id') id: number) {
    return this.messagesService.remove(id); 
  }
}
