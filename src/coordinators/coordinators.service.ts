import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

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

    async create(data: any) {
        return await this.prisma.coordinator.create({
            data: data
        });
    };

    async update(id: number, data: any) {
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
