import { NewsService } from './news.service';
import { CreateNewsDto } from './dto/create-news.dto';
import { UpdateNewsDto } from './dto/update-news.dto';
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

@Controller('news')
export class NewsController {
    constructor(
        private readonly service: NewsService
    ) {}

    @Get()
    findAll() {
        return this.service.findAll();
    }

    @Get(':id')
    findOne(
        @Param('id', ParseIntPipe) id: number
    ) {
        return this.service.findOne(id);
    }

    @Post()
    create(
        @Body() data: CreateNewsDto
    ) {
        return this.service.create(data);
    }

    @Patch(':id')
    update(
        @Param('id', ParseIntPipe) id: number,
        @Body() data: UpdateNewsDto
    ) {
        return this.service.update(id, data);
    }

    @Delete(':id')
    delete(
        @Param('id', ParseIntPipe) id: number
    ) {
        return this.service.delete(id);
    }
}
