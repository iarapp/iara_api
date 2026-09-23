import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ResearchesService } from '../researches.service';

describe('ResearchesService', () => {
  let service: ResearchesService;

  const prismaMock = {
    research: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },

    memberResearch: {
      findMany: vi.fn(),
    },

    project: {
      findMany: vi.fn(),
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();

    service = new ResearchesService(prismaMock as any);
  });

  // ==========================================
  // findAll
  // ==========================================

  describe('findAll', () => {
    it('should return all researches', async () => {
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

      prismaMock.research.findMany.mockResolvedValue(
        researches,
      );

      const result = await service.findAll();

      expect(result).toEqual(researches);

      expect(
        prismaMock.research.findMany,
      ).toHaveBeenCalledTimes(1);

      expect(
        prismaMock.research.findMany,
      ).toHaveBeenCalledWith();
    });
  });

  // ==========================================
  // findOne
  // ==========================================

  describe('findOne', () => {
    it('should return a research', async () => {
      const research = {
        id: 1,
        title: 'Visão Computacional',
      };

      prismaMock.research.findUnique.mockResolvedValue(
        research,
      );

      const result = await service.findOne(1);

      expect(result).toEqual(research);

      expect(
        prismaMock.research.findUnique,
      ).toHaveBeenCalledTimes(1);

      expect(
        prismaMock.research.findUnique,
      ).toHaveBeenCalledWith({
        where: {
          id: 1,
        },
      });
    });

    it('should return null when research does not exist', async () => {
      prismaMock.research.findUnique.mockResolvedValue(
        null,
      );

      const result = await service.findOne(999);

      expect(result).toBeNull();

      expect(
        prismaMock.research.findUnique,
      ).toHaveBeenCalledWith({
        where: {
          id: 999,
        },
      });
    });
  });

  // ==========================================
  // create
  // ==========================================

  describe('create', () => {
    it('should create a new research', async () => {
      const newResearch = {
        title: 'Visão Computacional',
      };

      const createdResearch = {
        id: 1,
        ...newResearch,
      };

      prismaMock.research.create.mockResolvedValue(
        createdResearch,
      );

      const result =
        await service.create(newResearch);

      expect(result).toEqual(createdResearch);

      expect(
        prismaMock.research.create,
      ).toHaveBeenCalledTimes(1);

      expect(
        prismaMock.research.create,
      ).toHaveBeenCalledWith({
        data: newResearch,
      });
    });
  });

  // ==========================================
  // update
  // ==========================================

  describe('update', () => {
    it('should update a research by id', async () => {
      const updatedData = {
        title: 'Inteligência Artificial',
      };

      const updatedResearch = {
        id: 1,
        ...updatedData,
      };

      prismaMock.research.update.mockResolvedValue(
        updatedResearch,
      );

      const result = await service.update(
        1,
        updatedData,
      );

      expect(result).toEqual(updatedResearch);

      expect(
        prismaMock.research.update,
      ).toHaveBeenCalledTimes(1);

      expect(
        prismaMock.research.update,
      ).toHaveBeenCalledWith({
        where: {
          id: 1,
        },
        data: updatedData,
      });
    });
  });

  // ==========================================
  // delete
  // ==========================================

  describe('delete', () => {
    it('should delete a research by id', async () => {
      const deletedResearch = {
        id: 1,
        title: 'Visão Computacional',
      };

      prismaMock.research.delete.mockResolvedValue(
        deletedResearch,
      );

      const result = await service.delete(1);

      expect(result).toEqual(deletedResearch);

      expect(
        prismaMock.research.delete,
      ).toHaveBeenCalledTimes(1);

      expect(
        prismaMock.research.delete,
      ).toHaveBeenCalledWith({
        where: {
          id: 1,
        },
      });
    });
  });

  // ==========================================
  // findMembers
  // ==========================================

  describe('findMembers', () => {
    it('should return members associated with a research', async () => {
      const members = [
        {
          id: 1,
          name: 'João Silva',
        },
        {
          id: 2,
          name: 'Maria Silva',
        },
      ];

      prismaMock.memberResearch.findMany.mockResolvedValue([
        {
          member: members[0],
        },
        {
          member: members[1],
        },
      ]);

      const result = await service.findMembers(1);

      expect(result).toEqual(members);

      expect(
        prismaMock.memberResearch.findMany,
      ).toHaveBeenCalledTimes(1);

      expect(
        prismaMock.memberResearch.findMany,
      ).toHaveBeenCalledWith({
        where: {
          researchId: 1,
        },
        select: {
          member: true,
        },
      });
    });

    it('should return an empty array when research has no members', async () => {
      prismaMock.memberResearch.findMany.mockResolvedValue(
        [],
      );

      const result = await service.findMembers(1);

      expect(result).toEqual([]);

      expect(
        prismaMock.memberResearch.findMany,
      ).toHaveBeenCalledWith({
        where: {
          researchId: 1,
        },
        select: {
          member: true,
        },
      });
    });
  });

  // ==========================================
  // findProjects
  // ==========================================

  describe('findProjects', () => {
    it('should return projects associated with a research', async () => {
      const projects = [
        {
          id: 1,
          researchId: 1,
          title: 'Atlas Digital',
          description:
            'Plataforma para organização de documentos.',
          year: 2024,
          repository:
            'https://github.com/example/atlas-digital',
          featured: true,
        },
        {
          id: 2,
          researchId: 1,
          title: 'Flora Vision',
          description:
            'Sistema de identificação de espécies.',
          year: 2025,
          repository:
            'https://github.com/example/flora-vision',
          featured: false,
        },
      ];

      prismaMock.project.findMany.mockResolvedValue(
        projects,
      );

      const result = await service.findProjects(1);

      expect(result).toEqual(projects);

      expect(
        prismaMock.project.findMany,
      ).toHaveBeenCalledTimes(1);

      expect(
        prismaMock.project.findMany,
      ).toHaveBeenCalledWith({
        where: {
          researchId: 1,
        },
      });
    });

    it('should return an empty array when research has no projects', async () => {
      prismaMock.project.findMany.mockResolvedValue(
        [],
      );

      const result = await service.findProjects(1);

      expect(result).toEqual([]);

      expect(
        prismaMock.project.findMany,
      ).toHaveBeenCalledWith({
        where: {
          researchId: 1,
        },
      });
    });
  });
});