import { Module } from '@nestjs/common';
import { MembersModule } from './members/members.module';
import { ProjectsModule } from './projects/projects.module';

import { ConfigModule } from '@nestjs/config';

import { PrismaModule } from './prisma/prisma.module';
import { CoordinatorsModule } from './coordinators/coordinators.module';
import { ResearchModule } from './researches/researches.module';
import { NewsModule } from './news/news.module';

@Module({
  imports: [
    MembersModule,
    ProjectsModule, 
    CoordinatorsModule,
    ResearchModule,
    PrismaModule,
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    NewsModule,
  ]
})
export class AppModule {}
