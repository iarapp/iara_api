import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMemberDto } from './dto/create-member.dto';
import { UpdateMemberDto } from './dto/update-member.dto';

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

  async create(data: CreateMemberDto) {
    return this.prisma.member.create({
      data: {
        name: data.name,
        academicLevel: data.academicLevel,
        entryYear: data.entryYear,
        role: data.role,
        linkedin: data.linkedin,
        lattes: data.lattes,
        researches: data.researchesId && {
          create: data.researchesId.map((researchId) => ({
            research: { connect: { id: researchId } },
          })),
        },
      },
    });
  }

  async update(id: number, data: UpdateMemberDto) {
    return this.prisma.member.update({
      where: {
        id,
      },
      data: {
        name: data.name,
        academicLevel: data.academicLevel,
        entryYear: data.entryYear,
        role: data.role,
        linkedin: data.linkedin,
        lattes: data.lattes,
        researches: data.researchesId && {
          deleteMany: {},
          create: data.researchesId.map((researchId) => ({
            research: { connect: { id: researchId } },
          })),
        },
      },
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