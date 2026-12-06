import { Body, Controller, HttpException, HttpStatus, Post } from '@nestjs/common';
import { AiPlannerService } from './ai-planner.service';

interface ChatRequestDto {
  message: string;
  history: { role: string; content: string }[];
}

@Controller('ai-planner')
export class AiPlannerController {
  constructor(private readonly aiPlannerService: AiPlannerService) {}

  @Post('chat')
  async chat(@Body() body: ChatRequestDto) {
    if (typeof body?.message !== 'string' || !body.message.trim()) {
      throw new HttpException('Message is required', HttpStatus.BAD_REQUEST);
    }
    const message = body.message.trim().slice(0, 4000);
    const history = Array.isArray(body.history)
      ? body.history
          .filter((item): item is { role: string; content: string } =>
            !!item && (item.role === 'user' || item.role === 'assistant') && typeof item.content === 'string',
          )
          .slice(-12)
          .map(item => ({ role: item.role, content: item.content.slice(0, 4000) }))
      : [];
    return this.aiPlannerService.chat(message, history);
  }

  @Post('mood')
  async mood(@Body() body: { mood: string }) {
    if (typeof body?.mood !== 'string' || !body.mood.trim()) {
      throw new HttpException('Mood is required', HttpStatus.BAD_REQUEST);
    }
    return this.aiPlannerService.getMoodRecommendations(body.mood.trim().slice(0, 120), '');
  }
}
