import { 
    Controller, 
    Get, 
    Param, 
    Post, 
    Body, 
    Patch, 
    Delete, 
    Query
} from '@nestjs/common';

import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { ProjectsService } from './projects.service';

@Controller('projects')
export class ProjectsController {
    constructor(
        private readonly service: ProjectsService
    ) {}

    @Get()
    findAll() {
        return this.service.findAll();
    };

    @Get(":id")
    findOne(@Param("id") id: string) {
        return this.service.findOne(Number(id));
    };

    @Post()
    create(@Body() data: CreateProjectDto) {
        return this.service.create(data)
    };

    @Get("search/title")
    findByTitle(@Query("title") title: string) {
        return this.service.findByTitle(title);
    };

    @Get("search/member")
    findByMemberName(@Query("name") memberName: string) {
        return this.service.findByMemberName(memberName);
    };

    @Patch(":id")
    update(
        @Param("id") id: string, 
        @Body() data: UpdateProjectDto
    ) {
        return this.service.update(Number(id), data);
    };

    @Delete(":id/delete")
    delete(@Param("id") id: string) {
        return this.service.delete(Number(id));
    };    
};
