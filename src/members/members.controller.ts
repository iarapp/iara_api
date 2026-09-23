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
import { UpdateProjectDto } from 'src/projects/dto/update-project.dto';

@Controller('members')
export class MembersController {
    constructor(
        private readonly membersService: MembersService,
    ) {}

    @Get()
    findAll() {
        return this.membersService.findAll();
    };

    @Get("search/name")
    findByName(@Query("name") name: string) {
        return this.membersService.findByName(name);
    };

    @Post()
    create(@Body() data: CreateMemberDto) {
        return this.membersService.create(data);
    };

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.membersService.findOne(Number(id));
    };

    @Patch(':id')
    update(
        @Param('id') id: string, 
        @Body() data: UpdateProjectDto
    ) {
        return this.membersService.update(Number(id), data);
    };

    @Delete(':id')
    delete(@Param('id') id: string) {
        return this.membersService.delete(Number(id));
    };

    @Get(':id/researches')
    findResearches(
    @Param('id', ParseIntPipe) id: number,
    ) {
        return this.membersService.findResearches(id);
    };
};
