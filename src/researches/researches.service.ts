import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateReseachDto } from './dto/create-researches.dto';
import { UpdatedResearchDto } from './dto/update-researches.dto';

@Injectable()
export class ResearchesService {
    constructor(
        private readonly prisma: PrismaService
    ) {}

    async findAll() {
        return await this.prisma.research.findMany();
    }

    async findOne(id: number) {
        return await this.prisma.research.findUnique({
            where: { id }
        });
    }

    async create(data: CreateReseachDto) {
        return await this.prisma.research.create({
            data: {
                title: data.title
            }
        });
    }

    async update(id: number, data: UpdatedResearchDto) {
        return await this.prisma.research.update({
            where: { id },
            data: data
        });
    }

    async delete(id: number) {
        return await this.prisma.research.delete({
            where: { id }
        });
    }

    async findMembers(researchId: number) {
        const relations = await this.prisma.memberResearch.findMany({
            where: {
                researchId
            },
            select: {
                member: true
            }
        });

        return await relations.map(({ member }) => member);
    }

    async findProjects(researchId: number) {
        return await this.prisma.project.findMany({
            where: {
                researchId
            }
        });
    }
}