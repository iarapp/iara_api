import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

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
                    mode: 'intensive',
                }
            }, include: {
                project: true
            },
        });

        return correlations.map((relation) => relation.project);
    };

    async findByResearchId(researchId: number) {

        return await this.prisma.project.findMany({
            where: {
                research: {
                    researchId: researchId,
                    mode: "intensive",
                }
            }, include: {
                research: true
            },
        });
    };

    async create(data: any) {
        return this.prisma.project.create({
            data: data
        });
    };

    async update(id: number, data: any) {
        return await this.prisma.project.update({
            where: { id },
            data: data
        })
    };

    async delete(id: number) {
        return await this.prisma.project.delete({
            where: { id }
        });
    };
};
