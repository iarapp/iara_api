import { 
    Controller, 
    Get, 
    Post, 
    Body, 
    Param, 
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

import { orNotFound } from '../common/not-found';
import { ApiIdParam, ApiNotFound, ApiValidationError, ApiWrite } from '../common/swagger';
import { Research } from '../researches/entities/research.entity';
import { MembersService } from './members.service';
import { CreateMemberDto } from './dto/create-member.dto';
import { UpdateMemberDto } from './dto/update-member.dto';
import { Member, MemberWithResearches } from './entities/member.entity';

@ApiTags('members')
@Controller('members')
export class MembersController {
    constructor(
        private readonly service: MembersService,
    ) {}

    @ApiOperation({ summary: 'Lista todos os membros (sem relações)' })
    @ApiOkResponse({ type: [Member] })
    @Get()
    findAll() {
        return this.service.findAll();
    };

    @ApiOperation({
        summary: 'Busca membros pelo nome exato',
        description: 'Igualdade exata, com distinção de maiúsculas/minúsculas.',
    })
    @ApiQuery({ name: 'name', example: 'Ana Souza' })
    @ApiOkResponse({ type: [Member] })
    @Get("name")
    findByName(@Query("name") name: string) {
        return this.service.findByName(name);
    };

    @ApiOperation({
        summary: 'Cria um membro',
        description: 'Se vier `researchesId`, vincula o membro às linhas de pesquisa informadas, que já precisam existir.',
    })
    @ApiCreatedResponse({ type: Member })
    @ApiValidationError()
    @ApiWrite()
    @Post()
    create(
        @Body() data: CreateMemberDto
    ) {
        return this.service.create(data);
    };

    @ApiOperation({
        summary: 'Busca um membro com suas pesquisas',
    })
    @ApiIdParam()
    @ApiNotFound()
    @ApiOkResponse({ type: MemberWithResearches })
    @ApiValidationError()
    @Get(':id')
    async findOne(
        @Param('id', ParseIntPipe) id: number
    ) {
        return orNotFound(await this.service.findOne(id));
    };

    @ApiOperation({
        summary: 'Atualiza parcialmente um membro',
        description: '`researchesId` ausente mantém as pesquisas; presente (inclusive `[]`) substitui a lista.',
    })
    @ApiIdParam()
    @ApiNotFound()
    @ApiOkResponse({ type: Member })
    @ApiValidationError()
    @ApiWrite()
    @Patch(':id')
    update(
        @Param('id', ParseIntPipe) id: number, 
        @Body() data: UpdateMemberDto
    ) {
        return this.service.update(id, data);
    };

    @ApiOperation({
        summary: 'Remove um membro',
        description: 'Responde 409 se o membro for coordenador ou estiver ligado a projetos ou pesquisas.',
    })
    @ApiIdParam()
    @ApiNotFound()
    @ApiOkResponse({ type: Member, description: 'Registro removido' })
    @ApiValidationError()
    @ApiWrite()
    @Delete(':id')
    delete(
        @Param('id', ParseIntPipe) id: number
    ) {
        return this.service.delete(id);
    };

    @ApiOperation({ summary: 'Lista as pesquisas de um membro' })
    @ApiIdParam()
    @ApiOkResponse({ type: [Research] })
    @ApiValidationError()
    @Get(':id/researches')
    findResearches(
    @Param('id', ParseIntPipe) id: number,
    ) {
        return this.service.findResearches(id);
    };
};
