import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

import { CreateCoordinatorDto } from './dto/create-coordinator.dto';
import { UpdateCoordinatorDto } from './dto/update-coordinator.dto';

@Injectable()
export class CoordinatorsService {
    constructor(private readonly prisma: PrismaService) {}

    async findAll() {
        return await this.prisma.coordinator.findMany();
    };

    async findOne(id: number) {
        return await this.prisma.coordinator.findUnique({
            where: { id }
        });
    };

    async create(data: CreateCoordinatorDto) {
        return await this.prisma.coordinator.create({
            data: {
                position: data.position,
                description: data.description,
                member: {
                    connect: {
                        id: data.memberId,
                    },
                },
            },
        });
    };

    async update(
        id: number, 
        data: UpdateCoordinatorDto
    ) {
        return await this.prisma.coordinator.update({
            where: { id },
            data: data
        });
    };

    async delete(id: number) {
        return await this.prisma.coordinator.delete({
            where: { id }
        });
    };

    async findByName(name: string) {
        return await this.prisma.coordinator.findFirst({
            where: {
                member: {
                    name: {
                    contains: name,
                    mode: 'insensitive',
                    },
                },
            },
            include: {
                member: true,
            },
        });
    }
};
