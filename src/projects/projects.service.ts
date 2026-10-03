import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';

@Injectable()
export class ProjectsService {
    constructor(private readonly prisma: PrismaService) {}

    async findAll() {
        return await this.prisma.project.findMany();
    };

    async findOne(id: number) {
        return await this.prisma.project.findUnique({
            where: { id }
        })
    };

    async findByTitle(title: string) {
        return await this.prisma.project.findMany({
            where: { title }
        });
    };

    async findByMemberName(memberName: string) {
        const correlations = await this.prisma.memberProject.findMany({
            where: {
                member: {
                    name: memberName,
                }
            }, include: {
                project: true
            },
        });

        return await correlations.map((relation) => relation.project);
    };

    async findByResearchId(researchId: number) {

        return await this.prisma.project.findMany({
            where: {
                research: {
                    id: researchId,
                }
            }, include: {
                research: true
            },
        });
    };

    async create(data: CreateProjectDto) {
        return this.prisma.project.create({
            data: {
                title: data.title,
                description: data.description,
                year: data.year,
                repository: data.repository,
                featured: data.featured,
                research: {
                    connect: { id: data.researchId },
                },
                members: data.membersId && {
                    create: data.membersId.map((memberId) => ({
                        member: { connect: { id: memberId } },
                    })),
                },
            }
        });
    };

    async update(id: number, data: UpdateProjectDto) {
        return await this.prisma.project.update({
            where: { id },
            data: {
                title: data.title,
                description: data.description,
                year: data.year,
                repository: data.repository,
                featured: data.featured,
                research: data.researchId === undefined
                    ? undefined
                    : { connect: { id: data.researchId } },
                members: data.membersId && {
                    deleteMany: {},
                    create: data.membersId.map((memberId) => ({
                        member: { connect: { id: memberId } },
                    })),
                },
            }
        })
    };

    async delete(id: number) {
        return await this.prisma.project.delete({
            where: { id }
        });
    };
};
