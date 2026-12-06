import {
  Injectable,
  Logger,
} from '@nestjs/common';
import axios, { AxiosError } from 'axios';
import { DestinationsService } from '../destinations/destinations.service';

const OPENROUTER_MODEL = 'poolside/laguna-m.1:free';
const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
const REQUEST_TIMEOUT_MS = 30000;

type ChatMessage = { role: string; content: string };

@Injectable()
export class AiPlannerService {
  private readonly logger = new Logger(AiPlannerService.name);

  constructor(private readonly destinationsService: DestinationsService) {}

  private async callOpenRouter(messages: ChatMessage[], maxTokens = 1024): Promise<string> {
    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) return this.localFallback(messages);
    try {
      const response = await this.requestOpenRouter(apiKey, messages, maxTokens);
      return this.extractReply(response.data);
    } catch (error) {
      const status = this.getHttpStatus(error);
      if (status === 401 || status === 429 || status === 404 || this.shouldRetry(error)) {
        this.logger.warn(`OpenRouter unavailable (status ${status || 'network'}); using demo response.`);
        return this.localFallback(messages);
      }
      throw error;
    }
  }

  private localFallback(messages: ChatMessage[]): string {
    const userMessages = messages.filter(m => m.role === 'user');
    const userPrompt = userMessages[userMessages.length - 1]?.content || '';
    if (/recommend exactly 3 destinations/i.test(userPrompt)) {
      return '**Demo mode:** Explore our published destinations for a trip that fits your mood. Our team can help compare options and build a personal itinerary.';
    }
    return '**Demo mode:** I can help you plan a trip. Tell me your destination, dates, budget, and the experiences you enjoy, and I’ll suggest a practical itinerary. Configure OPENROUTER_API_KEY for personalized AI recommendations.';
  }

  private async requestOpenRouter(apiKey: string, messages: ChatMessage[], maxTokens: number) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      return await axios.post(
        OPENROUTER_URL,
        {
          model: OPENROUTER_MODEL,
          max_tokens: maxTokens,
          messages,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
            'HTTP-Referer': process.env.OPENROUTER_SITE_URL || 'https://react-travel.app',
            'X-Title': process.env.OPENROUTER_APP_NAME || 'React Travel AI Planner',
          },
          signal: controller.signal,
          timeout: REQUEST_TIMEOUT_MS,
        },
      );
    } finally {
      clearTimeout(timeoutId);
    }
  }

  private extractReply(data: any): string {
    const reply = data?.choices?.[0]?.message?.content;

    if (typeof reply !== 'string' || !reply.trim()) {
      throw new Error('Invalid or empty response from OpenRouter');
    }

    return reply.trim();
  }

  private shouldRetry(error: unknown): boolean {
    if (!axios.isAxiosError(error)) {
      return false;
    }

    const axiosError = error as AxiosError<any>;
    const status = axiosError.response?.status;
    const providerCode = axiosError.response?.data?.error?.code;

    return (
      status === 429 ||
      providerCode === 429 ||
      status === 408 ||
      status === 502 ||
      status === 503 ||
      status === 504 ||
      axiosError.code === 'ECONNABORTED' ||
      axiosError.code === 'ETIMEDOUT' ||
      axiosError.code === 'ERR_CANCELED' ||
      !axiosError.response
    );
  }

  private getHttpStatus(error: unknown): number | undefined {
    if (!axios.isAxiosError(error)) {
      return undefined;
    }

    const providerCode = error.response?.data?.error?.code;
    return error.response?.status || (typeof providerCode === 'number' ? providerCode : undefined);
  }

  async chat(userMessage: string, history: { role: string; content: string }[]) {
    const destinations = await this.destinationsService.findPublished();
    const destinationList = destinations
      .map(d => `- ${d.title} | ${d.location} (${d.continent}) | ${d.priceFrom} | ${d.nights} nights | ${d.rating} rating`)
      .join('\n');

    const systemPrompt = `You are an enthusiastic and expert travel planner for a travel agency.
You help users plan their perfect trip based on their budget, preferences, and travel style.

Available destinations on our website:
${destinationList}

Guidelines:
- Recommend destinations from the list above when relevant
- Provide a clear day-by-day itinerary when asked
- Be warm, concise, and enthusiastic
- Use markdown: ## for headings, **bold** for destination names, bullet lists for activities
- End each response with a call to action referencing a specific destination name
- If no destination matches perfectly, suggest the closest one and explain why`;

    const messages = [
      { role: 'system', content: systemPrompt },
      ...history.filter(m => m.role === 'user' || m.role === 'assistant'),
      { role: 'user', content: userMessage },
    ];

    const reply = await this.callOpenRouter(messages, 512);
    return { reply };
  }

  async getMoodRecommendations(mood: string, destNames: string): Promise<{ reply: string }> {
    void destNames;

    const destinations = await this.destinationsService.findPublished();
    const destinationList = destinations
      .map(d => `- ${d.title} | ${d.location} (${d.continent}) | From ${d.priceFrom} | ${d.nights} nights`)
      .join('\n');

    const prompt = `You are a travel expert. A user is looking for a "${mood}" travel experience.

Available destinations:
${destinationList}

Task: Recommend exactly 3 destinations from the list above that best match the "${mood}" vibe.

For each destination, write:
## [Destination Name]
**Why it fits:** One sentence explaining why this destination suits the ${mood} mood.
**Best activities:** 3 bullet points of specific activities.
**Ideal for:** One sentence about the type of traveller.

Be enthusiastic, specific, and concise. Only recommend destinations from the list.`;

    const reply = await this.callOpenRouter([{ role: 'user', content: prompt }], 1024);
    return { reply };
  }
}
