import { 
    Controller, 
    Get, 
    Post, 
    Body, 
    Param, 
    Delete, 
    Patch, 
    Query 
} from '@nestjs/common';

import { CoordinatorsService } from './coordinators.service';
import { CreateCoordinatorDto } from './dto/create-coordinator.dto';
import { UpdatedCoordinatorDto } from './dto/update-coordinator.dto';

@Controller('coordinators')
export class CoordinatorsController {
    constructor(
        private readonly coordinatorsService: CoordinatorsService
    ) {}

    @Get()
    async findAll() {
        return await this.coordinatorsService.findAll();
    };
    
    @Get(":id")
    async findOne(@Param('id') id: string) {
        return await this.coordinatorsService.findOne(Number(id));
    };

    @Post()
    async create(@Body() data: CreateCoordinatorDto) {
        return await this.coordinatorsService.create(data);
    };

    @Patch(":id")
    async update(@Param('id') id: string, @Body() data: UpdatedCoordinatorDto) {
        return await this.coordinatorsService.update(Number(id), data);
    };

    @Delete(":id")
    async delete(@Param('id') id: string) {
        return await this.coordinatorsService.delete(Number(id));
    };

    @Get("search/name")
    async findByName(@Query("name") name: string) {
        return this.coordinatorsService.findByName(name);
    };
};