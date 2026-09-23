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

import { MembersService } from './members.service';
import { CreateMemberDto } from './dto/create-member.dto';
import { UpdateMemberDto } from './dto/update-member.dto';

@Controller('members')
export class MembersController {
    constructor(
        private readonly service: MembersService,
    ) {}

    @Get()
    findAll() {
        return this.service.findAll();
    };

    @Get("name")
    findByName(@Query("name") name: string) {
        return this.service.findByName(name);
    };

    @Post()
    create(
        @Body() data: CreateMemberDto
    ) {
        return this.service.create(data);
    };

    @Get(':id')
    findOne(
        @Param('id', ParseIntPipe) id: number
    ) {
        return this.service.findOne(id);
    };

    @Patch(':id')
    update(
        @Param('id', ParseIntPipe) id: number, 
        @Body() data: UpdateMemberDto
    ) {
        return this.service.update(id, data);
    };

    @Delete(':id')
    delete(
        @Param('id', ParseIntPipe) id: number
    ) {
        return this.service.delete(id);
    };

    @Get(':id/researches')
    findResearches(
    @Param('id', ParseIntPipe) id: number,
    ) {
        return this.service.findResearches(id);
    };
};
