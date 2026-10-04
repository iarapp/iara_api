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
import {
    ApiCreatedResponse,
    ApiOkResponse,
    ApiOperation,
    ApiTags,
} from '@nestjs/swagger';

import { orNotFound } from '../common/not-found';
import { ApiIdParam, ApiNotFound, ApiValidationError, ApiWrite } from '../common/swagger';
import { Member } from '../members/entities/member.entity';
import { Project } from '../projects/entities/project.entity';
import { ResearchesService } from './researches.service';
import { CreateReseachDto } from './dto/create-researches.dto';
import { UpdatedResearchDto } from './dto/update-researches.dto';
import { Research } from './entities/research.entity';

@ApiTags('researches')
@Controller('researches')
export class ResearchesController {
    constructor(
        private readonly researchesService: ResearchesService
    ) {}

    @ApiOperation({ summary: 'Lista todas as linhas de pesquisa' })
    @ApiOkResponse({ type: [Research] })
    @Get()
    findAll() {
        return this.researchesService.findAll();
    }

    @ApiOperation({
        summary: 'Busca uma linha de pesquisa',
    })
    @ApiIdParam()
    @ApiNotFound()
    @ApiOkResponse({ type: Research })
    @ApiValidationError()
    @Get(':id')
    async findOne(
        @Param('id', ParseIntPipe) id: number
    ) {
        return orNotFound(await this.researchesService.findOne(id));
    }

    @ApiOperation({ summary: 'Cria uma linha de pesquisa' })
    @ApiCreatedResponse({ type: Research })
    @ApiValidationError()
    @ApiWrite()
    @Post()
    create(
        @Body() data: CreateReseachDto
    ) {
        return this.researchesService.create(data);
    }

    @ApiOperation({
        summary: 'Atualiza uma linha de pesquisa',
        description: 'Usa PUT (e não PATCH), mas aceita body parcial.',
    })
    @ApiIdParam()
    @ApiNotFound()
    @ApiOkResponse({ type: Research })
    @ApiValidationError()
    @ApiWrite()
    @Put(':id')
    update(
        @Param('id', ParseIntPipe) id: number,
        @Body() data: UpdatedResearchDto
    ) {
        return this.researchesService.update(id, data);
    }

    @ApiOperation({
        summary: 'Remove uma linha de pesquisa',
        description: 'Responde 409 se ainda houver projetos ou membros vinculados.',
    })
    @ApiIdParam()
    @ApiNotFound()
    @ApiOkResponse({ type: Research, description: 'Registro removido' })
    @ApiValidationError()
    @ApiWrite()
    @Delete(':id')
    delete(
        @Param('id', ParseIntPipe) id: number
    ) {
        return this.researchesService.delete(id);
    }

    @ApiOperation({ summary: 'Lista os membros de uma linha de pesquisa' })
    @ApiIdParam()
    @ApiOkResponse({ type: [Member] })
    @ApiValidationError()
    @Get(':id/members')
    findMembers(
        @Param('id', ParseIntPipe) id: number
    ) {
        return this.researchesService.findMembers(id);
    }

    @ApiOperation({ summary: 'Lista os projetos de uma linha de pesquisa' })
    @ApiIdParam()
    @ApiOkResponse({ type: [Project] })
    @ApiValidationError()
    @Get(':id/projects')
    findProjects(
        @Param('id', ParseIntPipe) id: number
    ) {
        return this.researchesService.findProjects(id);
    }
}
