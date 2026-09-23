import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    ParseIntPipe,
    Post,
    Put,
} from '@nestjs/common';

import { ResearchesService } from './researches.service';
import { CreateReseachDto } from './dto/create-researches.dto';
import { UpdatedResearchDto } from './dto/update-researches.dto';

@Controller('researches')
export class ResearchesController {
    constructor(
        private readonly researchesService: ResearchesService
    ) {}

    @Get()
    findAll() {
        return this.researchesService.findAll();
    }

    @Get(':id')
    findOne(
        @Param('id', ParseIntPipe) id: number
    ) {
        return this.researchesService.findOne(id);
    }

    @Post()
    create(
        @Body() data: CreateReseachDto
    ) {
        return this.researchesService.create(data);
    }

    @Put(':id')
    update(
        @Param('id', ParseIntPipe) id: number,
        @Body() data: UpdatedResearchDto
    ) {
        return this.researchesService.update(id, data);
    }

    @Delete(':id')
    delete(
        @Param('id', ParseIntPipe) id: number
    ) {
        return this.researchesService.delete(id);
    }

    @Get(':id/members')
    findMembers(
        @Param('id', ParseIntPipe) id: number
    ) {
        return this.researchesService.findMembers(id);
    }

    @Get(':id/projects')
    findProjects(
        @Param('id', ParseIntPipe) id: number
    ) {
        return this.researchesService.findProjects(id);
    }
}