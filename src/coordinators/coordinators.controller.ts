import { 
    Controller, 
    Get, 
    Post, 
    Body, 
    Param, 
    Delete, 
    Patch, 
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

import { orNotFound } from '../common/not-found';
import { ApiIdParam, ApiNotFound, ApiValidationError, ApiWrite } from '../common/swagger';
import { CoordinatorsService } from './coordinators.service';
import { CreateCoordinatorDto } from './dto/create-coordinator.dto';
import { UpdateCoordinatorDto } from './dto/update-coordinator.dto';
import { Coordinator, CoordinatorWithMember } from './entities/coordinator.entity';

@ApiTags('coordinators')
@Controller('coordinators')
export class CoordinatorsController {
    constructor(
        private readonly service: CoordinatorsService
    ) {}

    @ApiOperation({ summary: 'Lista todos os coordenadores (sem o membro incluído)' })
    @ApiOkResponse({ type: [Coordinator] })
    @Get()
    async findAll() {
        return await this.service.findAll();
    };

    @ApiOperation({
        summary: 'Busca o primeiro coordenador cujo membro contém o nome',
        description: 'Busca sem distinção de maiúsculas/minúsculas, com o membro incluído. Sem resultado responde 200 com corpo vazio.',
    })
    @ApiQuery({ name: 'name', example: 'Ana' })
    @ApiOkResponse({ type: CoordinatorWithMember })
    @Get("name")
    async findByName(@Query("name") name: string) {
        return this.service.findByName(name);
    };

    @ApiOperation({ summary: 'Busca um coordenador' })
    @ApiIdParam()
    @ApiOkResponse({ type: Coordinator })
    @ApiNotFound()
    @ApiValidationError()
    @Get(":id")
    async findOne(
        @Param('id', ParseIntPipe) id: number
    ) {
        return orNotFound(await this.service.findOne(id));
    };

    @ApiOperation({
        summary: 'Cria um coordenador',
        description: 'Conecta ao membro `memberId`. Cada membro pode ter no máximo um registro de coordenador.',
    })
    @ApiCreatedResponse({ type: Coordinator })
    @ApiValidationError()
    @ApiWrite()
    @Post()
    async create(
        @Body() data: CreateCoordinatorDto
    ) {
        return await this.service.create(data);
    };

    @ApiOperation({ summary: 'Atualiza parcialmente um coordenador' })
    @ApiIdParam()
    @ApiNotFound()
    @ApiOkResponse({ type: Coordinator })
    @ApiValidationError()
    @ApiWrite()
    @Patch(":id")
    async update(
        @Param('id', ParseIntPipe) id: number, 
        @Body() data: UpdateCoordinatorDto
    ) {
        return await this.service.update(id, data);
    };

    @ApiOperation({
        summary: 'Remove um coordenador',
        description: 'Remove só o registro de coordenador; o membro continua.',
    })
    @ApiIdParam()
    @ApiNotFound()
    @ApiOkResponse({ type: Coordinator, description: 'Registro removido' })
    @ApiValidationError()
    @ApiWrite()
    @Delete(":id")
    async delete(
        @Param('id', ParseIntPipe) id: number
    ) {
        return await this.service.delete(id);
    };
};
