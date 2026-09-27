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

import { CoordinatorsService } from './coordinators.service';
import { CreateCoordinatorDto } from './dto/create-coordinator.dto';
import { UpdateCoordinatorDto } from './dto/update-coordinator.dto';

@Controller('coordinators')
export class CoordinatorsController {
    constructor(
        private readonly service: CoordinatorsService
    ) {}

    @Get()
    async findAll() {
        return await this.service.findAll();
    };
    
    @Get(":id")
    async findOne(
        @Param('id', ParseIntPipe) id: number
    ) {
        return await this.service.findOne(id);
    };

    @Post()
    async create(
        @Body() data: CreateCoordinatorDto
    ) {
        return await this.service.create(data);
    };

    @Patch(":id")
    async update(
        @Param('id', ParseIntPipe) id: number, 
        @Body() data: UpdateCoordinatorDto
    ) {
        return await this.service.update(id, data);
    };

    @Delete(":id")
    async delete(
        @Param('id', ParseIntPipe) id: number
    ) {
        return await this.service.delete(id);
    };

    @Get("name")
    async findByName(@Query("name") name: string) {
        return this.service.findByName(name);
    };
};