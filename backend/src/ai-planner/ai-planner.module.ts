import { Module } from '@nestjs/common';
import { AiPlannerController } from './ai-planner.controller';
import { AiPlannerService } from './ai-planner.service';
import { DestinationsModule } from '../destinations/destinations.module';

@Module({
  imports: [DestinationsModule],
  controllers: [AiPlannerController],
  providers: [AiPlannerService],
})
export class AiPlannerModule {}
