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
    findOne(
        @Param("id", ParseIntPipe) id: number
    ) {
        return this.service.findOne(id);
    };

    @Post()
    create(
        @Body() data: CreateProjectDto
    ) {
        return this.service.create(data)
    };

    @Get("title")
    findByTitle(
        @Query("title") title: string
    ) {
        return this.service.findByTitle(title);
    };

    @Get("member")
    findByMemberName(
        @Query("name") memberName: string
    ) {
        return this.service.findByMemberName(memberName);
    };

    @Patch(":id")
    update(
        @Param("id", ParseIntPipe) id: number, 
        @Body() data: UpdateProjectDto
    ) {
        return this.service.update(id, data);
    };

    @Delete(":id/delete")
    delete(
        @Param("id", ParseIntPipe) id: number
    ) {
        return this.service.delete(id);
    };    
};
