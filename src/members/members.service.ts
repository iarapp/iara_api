import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class MembersService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.member.findMany();
  }

  async findOne(id: number) {
    const member = await this.prisma.member.findUnique({
      where: {
        id,
      },
      include: {
        researches: {
          include: {
            research: true,
          },
        },
      },
    });

    if (!member) {
      return null;
    }

    return {
      ...member,
      researches: member.researches.map(
        ({ research }) => research,
      ),
    };
  }

  async create(data: any) {
    return this.prisma.member.create({
      data,
    });
  }

  async update(id: number, data: any) {
    return this.prisma.member.update({
      where: {
        id,
      },
      data,
    });
  }

  async delete(id: number) {
    return this.prisma.member.delete({
      where: {
        id,
      },
    });
  }

  async findByName(name: string) {
    return this.prisma.member.findMany({
      where: {
        name,
      },
    });
  }

  async findByProjectName(projectName: string) {
    return this.prisma.member.findMany({
      where: {
        projects: {
          some: {
            project: {
              title: {
                equals: projectName,
                mode: 'insensitive',
              },
            },
          },
        },
      },
      include: {
        projects: {
          include: {
            project: true,
          },
        },
      },
    });
  }

  async findResearches(memberId: number) {
    const relations = await this.prisma.memberResearch.findMany({
      where: {
        memberId,
      },
      select: {
        research: true,
      },
    });

    return relations.map(({ research }) => research);
  }
}