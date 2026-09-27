import { describe, it, expect, beforeEach, vi } from 'vitest';
import { CoordinatorsService } from '../coordinators.service';

describe('CoordinatorsService', () => {
  let service: CoordinatorsService;

  const prismaMock = {
    coordinator: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      findFirst: vi.fn(),
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();

    service = new CoordinatorsService(prismaMock as any);
  });

  describe('findAll', () => {
    it('should return all coordinators', async () => {
      const coordinators = [
        {
          id: 1,
          memberId: 1,
          position: 'Coordenador Geral',
          description: 'Responsável pela coordenação do projeto',
        },
        {
          id: 2,
          memberId: 2,
          position: 'Coordenadora Geral',
          description: 'Responsável pela coordenação do projeto',
        },
      ];

      prismaMock.coordinator.findMany.mockResolvedValue(coordinators);

      const result = await service.findAll();

      expect(result).toEqual(coordinators);

      expect(prismaMock.coordinator.findMany)
        .toHaveBeenCalledTimes(1);

      expect(prismaMock.coordinator.findMany)
        .toHaveBeenCalledWith();
    });
  });

  describe('findOne', () => {
    it('should return a coordinator by id', async () => {
      const coordinator = {
        id: 1,
        memberId: 1,
        position: 'Coordenador Geral',
        description: 'Responsável pela coordenação do projeto',
      };

      prismaMock.coordinator.findUnique.mockResolvedValue(coordinator);

      const result = await service.findOne(1);

      expect(result).toEqual(coordinator);

      expect(prismaMock.coordinator.findUnique)
        .toHaveBeenCalledTimes(1);

      expect(prismaMock.coordinator.findUnique)
        .toHaveBeenCalledWith({
          where: { id: 1 },
        });
    });
  });

  describe('create', () => {
    it('should create a new coordinator', async () => {
      const newCoordinator = {
        memberId: 1,
        position: 'Coordenador Geral',
        description: 'Responsável pela coordenação do projeto',
      };

      const createdCoordinator = {
        id: 1,
        ...newCoordinator,
      };

      prismaMock.coordinator.create.mockResolvedValue(createdCoordinator);

      const result = await service.create(newCoordinator);

      expect(result).toEqual(createdCoordinator);

      expect(prismaMock.coordinator.create)
        .toHaveBeenCalledTimes(1);

      expect(prismaMock.coordinator.create)
        .toHaveBeenCalledWith({
          data: {
            member: {
              connect: {
                id: newCoordinator.memberId,
              },
            },
            position: newCoordinator.position,
            description: newCoordinator.description,
          },
        });
    });
  });

  describe('update', () => {
    it('should update a coordinator by id', async () => {
      const updatedData = {
        position: 'Coordenador de Projetos',
        description: 'Responsável pelos projetos da organização',
      };

      const updatedCoordinator = {
        id: 1,
        memberId: 1,
        ...updatedData,
      };

      prismaMock.coordinator.update.mockResolvedValue(updatedCoordinator);

      const result = await service.update(1, updatedData);

      expect(result).toEqual(updatedCoordinator);

      expect(prismaMock.coordinator.update)
        .toHaveBeenCalledTimes(1);

      expect(prismaMock.coordinator.update)
        .toHaveBeenCalledWith({
          where: { id: 1 },
          data: updatedData,
        });
    });
  });

  describe('delete', () => {
    it('should delete a coordinator by id', async () => {
      const deletedCoordinator = {
        id: 1,
        memberId: 1,
        position: 'Coordenador Geral',
        description: 'Responsável pela coordenação do projeto',
      };

      prismaMock.coordinator.delete.mockResolvedValue(deletedCoordinator);

      const result = await service.delete(1);

      expect(result).toEqual(deletedCoordinator);

      expect(prismaMock.coordinator.delete)
        .toHaveBeenCalledTimes(1);

      expect(prismaMock.coordinator.delete)
        .toHaveBeenCalledWith({
          where: { id: 1 },
        });
    });
  });

  it("should find a coordinator by name", async () => {
    const coordinator = {
      id: 1,
      memberId: 1,
      position: 'Coordenador Geral',
      description: 'Responsável pela coordenação do projeto',
      member: {
        id: 1,
        name: 'John Doe',
      },
    };

    prismaMock.coordinator.findFirst.mockResolvedValue(coordinator);

    const result = await service.findByName(coordinator.member.name);

    expect(result).toEqual(coordinator);

    expect(prismaMock.coordinator.findFirst)
      .toHaveBeenCalledTimes(1);

    expect(prismaMock.coordinator.findFirst)
      .toHaveBeenCalledWith({
        where: {
          member: {
            name: {
              contains: 'John Doe',
              mode: 'insensitive',
            },
          },
        },
        include: {
          member: true,
        },
      });
  });
});