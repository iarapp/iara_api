import { 
    Controller, 
    Get, 
    Param, 
    Post, 
    Body, 
    Patch, 
    Delete, 
    Query,
    ParseIntPipe
} from '@nestjs/common';
import {
    ApiCreatedResponse,
    ApiOkResponse,
    ApiOperation,
    ApiQuery,
    ApiTags,
} from '@nestjs/swagger';

import { ApiIdParam, ApiValidationError, ApiWrite } from '../common/swagger';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { Project } from './entities/project.entity';
import { ProjectsService } from './projects.service';

const UNREACHABLE_ROUTE =
    '⚠️ Inacessível hoje: a rota foi declarada depois de `GET /projects/:id`, ' +
    'que captura a requisição e responde 400.';

@ApiTags('projects')
@Controller('projects')
export class ProjectsController {
    constructor(
        private readonly service: ProjectsService
    ) {}

    @ApiOperation({ summary: 'Lista todos os projetos (sem relações)' })
    @ApiOkResponse({ type: [Project] })
    @Get()
    findAll() {
        return this.service.findAll();
    };

    @ApiOperation({
        summary: 'Busca um projeto (sem relações)',
        description: 'ID inexistente responde 200 com corpo vazio.',
    })
    @ApiIdParam()
    @ApiOkResponse({ type: Project })
    @ApiValidationError()
    @Get(":id")
    findOne(
        @Param("id", ParseIntPipe) id: number
    ) {
        return this.service.findOne(id);
    };

    @ApiOperation({
        summary: 'Cria um projeto',
        description: 'Conecta à pesquisa `researchId` e, se vier `membersId`, cria os vínculos com membros.',
    })
    @ApiCreatedResponse({ type: Project })
    @ApiValidationError()
    @ApiWrite()
    @Post()
    create(
        @Body() data: CreateProjectDto
    ) {
        return this.service.create(data)
    };

    @ApiOperation({
        summary: 'Busca projetos pelo título exato',
        description: UNREACHABLE_ROUTE,
    })
    @ApiQuery({ name: 'title', example: 'Detector de X' })
    @ApiOkResponse({ type: [Project] })
    @Get("title")
    findByTitle(
        @Query("title") title: string
    ) {
        return this.service.findByTitle(title);
    };

    @ApiOperation({
        summary: 'Busca os projetos de um membro pelo nome exato',
        description: UNREACHABLE_ROUTE,
    })
    @ApiQuery({ name: 'name', example: 'Ana Souza' })
    @ApiOkResponse({ type: [Project] })
    @Get("member")
    findByMemberName(
        @Query("name") memberName: string
    ) {
        return this.service.findByMemberName(memberName);
    };

    @ApiOperation({
        summary: 'Atualiza parcialmente um projeto',
        description: '`membersId` ausente mantém os membros; presente (inclusive `[]`) substitui a lista.',
    })
    @ApiIdParam()
    @ApiOkResponse({ type: Project })
    @ApiValidationError()
    @ApiWrite()
    @Patch(":id")
    update(
        @Param("id", ParseIntPipe) id: number, 
        @Body() data: UpdateProjectDto
    ) {
        return this.service.update(id, data);
    };

    @ApiOperation({
        summary: 'Remove um projeto',
        description: 'Repare no sufixo `/delete`. Falha com 500 se houver membros vinculados.',
    })
    @ApiIdParam()
    @ApiOkResponse({ type: Project, description: 'Registro removido' })
    @ApiValidationError()
    @ApiWrite()
    @Delete(":id/delete")
    delete(
        @Param("id", ParseIntPipe) id: number
    ) {
        return this.service.delete(id);
    };    
};
