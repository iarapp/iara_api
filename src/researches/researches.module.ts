import { Module } from '@nestjs/common';
import { ResearchService } from './researches.service';
import { ResearchController } from './researches.controller';
import { PrismaService } from 'src/prisma/prisma.service';

@Module({
  imports: [PrismaService],
  providers: [ResearchService],
  controllers: [ResearchController]
})
export class ResearchModule {}
