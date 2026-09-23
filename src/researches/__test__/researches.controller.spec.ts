import {
  describe,
  it,
  expect,
  beforeEach,
  vi,
} from 'vitest';

import { ResearchesController } from '../researches.controller';
import { ResearchesService } from '../researches.service';

describe('ResearchesController', () => {
  let controller: ResearchesController;

  const serviceMock = {
    findAll: vi.fn(),
    findOne: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    findMembers: vi.fn(),
    findProjects: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();

    controller = new ResearchesController(
      serviceMock as any,
    );
  });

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

      serviceMock.findAll.mockResolvedValue(
        researches,
      );

      const result = await controller.findAll();

      expect(result).toEqual(researches);

      expect(
        serviceMock.findAll,
      ).toHaveBeenCalledTimes(1);

      expect(
        serviceMock.findAll,
      ).toHaveBeenCalledWith();
    });
  });

  describe('findOne', () => {
    it('should return a research by id', async () => {
      const research = {
        id: 1,
        title: 'Visão Computacional',
      };

      serviceMock.findOne.mockResolvedValue(
        research,
      );

      const result = await controller.findOne(1);

      expect(result).toEqual(research);

      expect(
        serviceMock.findOne,
      ).toHaveBeenCalledTimes(1);

      expect(
        serviceMock.findOne,
      ).toHaveBeenCalledWith(1);
    });
  });

  describe('create', () => {
    it('should create a research', async () => {
      const dto = {
        title: 'Visão Computacional',
      };

      const research = {
        id: 1,
        ...dto,
      };

      serviceMock.create.mockResolvedValue(
        research,
      );

      const result = await controller.create(dto);

      expect(result).toEqual(research);

      expect(
        serviceMock.create,
      ).toHaveBeenCalledTimes(1);

      expect(
        serviceMock.create,
      ).toHaveBeenCalledWith(dto);
    });
  });

  describe('update', () => {
    it('should update a research', async () => {
      const dto = {
        title: 'Inteligência Artificial',
      };

      const research = {
        id: 1,
        ...dto,
      };

      serviceMock.update.mockResolvedValue(
        research,
      );

      const result =
        await controller.update(1, dto);

      expect(result).toEqual(research);

      expect(
        serviceMock.update,
      ).toHaveBeenCalledTimes(1);

      expect(
        serviceMock.update,
      ).toHaveBeenCalledWith(1, dto);
    });
  });

  describe('delete', () => {
    it('should delete a research', async () => {
      const research = {
        id: 1,
        title: 'Visão Computacional',
      };

      serviceMock.delete.mockResolvedValue(
        research,
      );

      const result = await controller.delete(1);

      expect(result).toEqual(research);

      expect(
        serviceMock.delete,
      ).toHaveBeenCalledTimes(1);

      expect(
        serviceMock.delete,
      ).toHaveBeenCalledWith(1);
    });
  });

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

      serviceMock.findMembers.mockResolvedValue(
        members,
      );

      const result =
        await controller.findMembers(1);

      expect(result).toEqual(members);

      expect(
        serviceMock.findMembers,
      ).toHaveBeenCalledTimes(1);

      expect(
        serviceMock.findMembers,
      ).toHaveBeenCalledWith(1);
    });
  });

  describe('findProjects', () => {
    it('should return projects associated with a research', async () => {
      const projects = [
        {
          id: 1,
          researchId: 1,
          title: 'Atlas Digital',
        },
        {
          id: 2,
          researchId: 1,
          title: 'Flora Vision',
        },
      ];

      serviceMock.findProjects.mockResolvedValue(
        projects,
      );

      const result =
        await controller.findProjects(1);

      expect(result).toEqual(projects);

      expect(
        serviceMock.findProjects,
      ).toHaveBeenCalledTimes(1);

      expect(
        serviceMock.findProjects,
      ).toHaveBeenCalledWith(1);
    });
  });
});