import { NewsService } from './news.service';
import { CreateNewsDto } from './dto/create-news.dto';
import { UpdateNewsDto } from './dto/update-news.dto';
import { News } from './entities/news.entity';
import { ApiIdParam, ApiValidationError, ApiWrite } from '../common/swagger';
import { 
    Controller, 
    Get, 
    Param, 
    ParseIntPipe, 
    Body, 
    Post, 
    Patch, 
    Delete 
} from '@nestjs/common';
import {
    ApiCreatedResponse,
    ApiOkResponse,
    ApiOperation,
    ApiTags,
} from '@nestjs/swagger';

@ApiTags('news')
@Controller('news')
export class NewsController {
    constructor(
        private readonly service: NewsService
    ) {}

    @ApiOperation({ summary: 'Lista todas as notícias (sem ordenação explícita)' })
    @ApiOkResponse({ type: [News] })
    @Get()
    findAll() {
        return this.service.findAll();
    }

    @ApiOperation({
        summary: 'Busca uma notícia',
        description: 'ID inexistente responde 200 com corpo vazio.',
    })
    @ApiIdParam()
    @ApiOkResponse({ type: News })
    @ApiValidationError()
    @Get(':id')
    findOne(
        @Param('id', ParseIntPipe) id: number
    ) {
        return this.service.findOne(id);
    }

    @ApiOperation({ summary: 'Cria uma notícia' })
    @ApiCreatedResponse({ type: News })
    @ApiValidationError()
    @ApiWrite()
    @Post()
    create(
        @Body() data: CreateNewsDto
    ) {
        return this.service.create(data);
    }

    @ApiOperation({ summary: 'Atualiza parcialmente uma notícia' })
    @ApiIdParam()
    @ApiOkResponse({ type: News })
    @ApiValidationError()
    @ApiWrite()
    @Patch(':id')
    update(
        @Param('id', ParseIntPipe) id: number,
        @Body() data: UpdateNewsDto
    ) {
        return this.service.update(id, data);
    }

    @ApiOperation({ summary: 'Remove uma notícia' })
    @ApiIdParam()
    @ApiOkResponse({ type: News, description: 'Registro removido' })
    @ApiValidationError()
    @ApiWrite()
    @Delete(':id')
    delete(
        @Param('id', ParseIntPipe) id: number
    ) {
        return this.service.delete(id);
    }
}
