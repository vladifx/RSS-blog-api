import { Module } from '@nestjs/common';
import { AiManager } from './ai.manager';

@Module({
  providers: [AiManager],
  exports: [AiManager],
})
export class AiModule {}