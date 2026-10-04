import { describe, it, expect, beforeEach, vi } from 'vitest';
import { MembersService } from '../members.service';

describe('MembersService', () => {
  let service: MembersService;

  const prismaMock = {
    member: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },

    memberResearch: {
      findMany: vi.fn(),
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();

    service = new MembersService(prismaMock as any);
  });

  describe('findAll', () => {
    it('should return all members', async () => {
      const members = [
        {
          id: 1,
          name: 'John Doe',
        },
        {
          id: 2,
          name: 'Jane Doe',
        },
      ];

      prismaMock.member.findMany.mockResolvedValue(members);

      const result = await service.findAll();

      expect(result).toEqual(members);

      expect(prismaMock.member.findMany)
        .toHaveBeenCalledTimes(1);

      expect(prismaMock.member.findMany)
        .toHaveBeenCalledWith();
    });
  });

  describe('findOne', () => {
    it('should return a member with their researches', async () => {
      const member = {
        id: 1,
        name: 'Eric',
        academicLevel: 'Graduação',
        entryYear: 2025,
        role: 'Pesquisador',
        linkedin: null,
        lattes: null,

        researches: [
          {
            research: {
              id: 1,
              title: 'Visão Computacional',
            },
          },
          {
            research: {
              id: 2,
              title: 'Aprendizado de Máquina',
            },
          },
        ],
      };

      prismaMock.member.findUnique.mockResolvedValue(member);

      const result = await service.findOne(1);

      expect(
        prismaMock.member.findUnique,
      ).toHaveBeenCalledTimes(1);

      expect(
        prismaMock.member.findUnique,
      ).toHaveBeenCalledWith({
        where: {
          id: 1,
        },
        include: {
          researches: {
            include: {
              research: true,
            },
          },
        },
      });

      expect(result).toEqual({
        ...member,
        researches: [
          {
            id: 1,
            title: 'Visão Computacional',
          },
          {
            id: 2,
            title: 'Aprendizado de Máquina',
          },
        ],
      });
    });

    it('should return null when member does not exist', async () => {
      prismaMock.member.findUnique.mockResolvedValue(null);

      const result = await service.findOne(999);

      expect(result).toBeNull();

      expect(
        prismaMock.member.findUnique,
      ).toHaveBeenCalledWith({
        where: {
          id: 999,
        },
        include: {
          researches: {
            include: {
              research: true,
            },
          },
        },
      });
    });
  });

  describe('create', () => {
    it('should create a new member', async () => {
      const newMember = {
        name: 'John Doe',
      };

      const createdMember = {
        id: 1,
        ...newMember,
      };

      prismaMock.member.create.mockResolvedValue(
        createdMember,
      );

      const result = await service.create(newMember);

      expect(result).toEqual(createdMember);

      expect(
        prismaMock.member.create,
      ).toHaveBeenCalledTimes(1);

      expect(
        prismaMock.member.create,
      ).toHaveBeenCalledWith({
        data: newMember,
      });
    });

    it('should link the member to existing researches', async () => {
      prismaMock.member.create.mockResolvedValue({ id: 1 });

      await service.create({ name: 'John Doe', researchesId: [1, 2] });

      expect(prismaMock.member.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          researches: {
            create: [
              { research: { connect: { id: 1 } } },
              { research: { connect: { id: 2 } } },
            ],
          },
        }),
      });
    });
  });

  describe('update', () => {
    it('should replace the researches when researchesId is present', async () => {
      prismaMock.member.update.mockResolvedValue({ id: 1 });

      await service.update(1, { researchesId: [3] });

      expect(prismaMock.member.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: expect.objectContaining({
          researches: {
            deleteMany: {},
            create: [{ research: { connect: { id: 3 } } }],
          },
        }),
      });
    });

    it('should keep the researches when researchesId is absent', async () => {
      prismaMock.member.update.mockResolvedValue({ id: 1 });

      await service.update(1, { name: 'Jane Doe' });

      const [[args]] = prismaMock.member.update.mock.calls as [[{ data: { researches?: unknown } }]];
      expect(args.data.researches).toBeUndefined();
    });

    it('should update a member by id', async () => {
      const updatedData = {
        name: 'Jane Doe',
      };

      const updatedMember = {
        id: 1,
        ...updatedData,
      };

      prismaMock.member.update.mockResolvedValue(
        updatedMember,
      );

      const result = await service.update(
        1,
        updatedData,
      );

      expect(result).toEqual(updatedMember);

      expect(
        prismaMock.member.update,
      ).toHaveBeenCalledTimes(1);

      expect(
        prismaMock.member.update,
      ).toHaveBeenCalledWith({
        where: {
          id: 1,
        },
        data: updatedData,
      });
    });
  });

  describe('delete', () => {
    it('should delete a member by id', async () => {
      const deletedMember = {
        id: 1,
        name: 'John Doe',
      };

      prismaMock.member.delete.mockResolvedValue(
        deletedMember,
      );

      const result = await service.delete(1);

      expect(result).toEqual(deletedMember);

      expect(
        prismaMock.member.delete,
      ).toHaveBeenCalledTimes(1);

      expect(
        prismaMock.member.delete,
      ).toHaveBeenCalledWith({
        where: {
          id: 1,
        },
      });
    });
  });

  describe('findByName', () => {
    it('should find members by name', async () => {
      const members = [
        {
          id: 1,
          name: 'John Smith',
          academicLevel: 'Graduação',
          entryYear: 2024,
          role: 'Pesquisador',
          linkedin: 'https://linkedin.com/in/johnsmith',
          lattes: 'http://lattes.cnpq.br/123456789',
        },
      ];

      prismaMock.member.findMany.mockResolvedValue(
        members,
      );

      const result = await service.findByName(
        'John Smith',
      );

      expect(result).toEqual(members);

      expect(
        prismaMock.member.findMany,
      ).toHaveBeenCalledTimes(1);

      expect(
        prismaMock.member.findMany,
      ).toHaveBeenCalledWith({
        where: {
          name: 'John Smith',
        },
      });
    });
  });

  describe('findByProjectName', () => {
    it('should return members related to a project name', async () => {
      const projectName = 'Atlas Digital';

      const members = [
        {
          id: 1,
          name: 'João Silva',
          academicLevel: 'Graduação',
          entryYear: 2024,
          role: 'Pesquisador',
          linkedin: 'https://linkedin.com/in/joao',
          lattes: 'http://lattes.cnpq.br/123',

          projects: [
            {
              memberId: 1,
              projectId: 1,

              project: {
                id: 1,
                researchId: 1,
                title: 'Atlas Digital',
                description:
                  'Plataforma para organização e consulta de documentos digitais.',
                year: 2024,
                repository:
                  'https://github.com/example/atlas-digital',
                featured: true,
              },
            },
          ],
        },
      ];

      prismaMock.member.findMany.mockResolvedValue(
        members,
      );

      const result =
        await service.findByProjectName(projectName);

      expect(result).toEqual(members);

      expect(
        prismaMock.member.findMany,
      ).toHaveBeenCalledTimes(1);

      expect(
        prismaMock.member.findMany,
      ).toHaveBeenCalledWith({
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
    });
  });

  describe('findResearches', () => {
    it('should return researches associated with a member', async () => {
      const researches = [
        {
          id: 1,
          title: 'Visão Computacional',
        },
        {
          id: 2,
          title: 'Aprendizado de Máquina',
        },
      ];

      prismaMock.memberResearch.findMany.mockResolvedValue([
        {
          research: researches[0],
        },
        {
          research: researches[1],
        },
      ]);

      const result = await service.findResearches(1);

      expect(result).toEqual(researches);

      expect(
        prismaMock.memberResearch.findMany,
      ).toHaveBeenCalledTimes(1);

      expect(
        prismaMock.memberResearch.findMany,
      ).toHaveBeenCalledWith({
        where: {
          memberId: 1,
        },
        select: {
          research: true,
        },
      });
    });

    it('should return an empty array when member has no researches', async () => {
      prismaMock.memberResearch.findMany.mockResolvedValue([]);

      const result = await service.findResearches(1);

      expect(result).toEqual([]);

      expect(
        prismaMock.memberResearch.findMany,
      ).toHaveBeenCalledWith({
        where: {
          memberId: 1,
        },
        select: {
          research: true,
        },
      });
    });
  });
});