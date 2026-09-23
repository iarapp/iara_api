import { Test, TestingModule } from '@nestjs/testing';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { CoordinatorsService } from '../coordinators.service';
import { CoordinatorsController } from '../coordinators.controller';

describe('CoordinatorsController', () => {
  let controller: CoordinatorsController;

  const coordinatorsServiceMock = {
    findAll: vi.fn(),
    findOne: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn()
  };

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

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [{
        provide: CoordinatorsService,
        useValue: coordinatorsServiceMock
      }],
      controllers: [CoordinatorsController],
    }).compile();

    controller = module.get<CoordinatorsController>(CoordinatorsController);
  });

  it('should return all coordinators', async () => {

      coordinatorsServiceMock.findAll.mockResolvedValue(coordinators);

      const result = await controller.findAll();

      expect(result).toEqual(coordinators);

      expect(coordinatorsServiceMock.findAll)
        .toHaveBeenCalledTimes(1)

      expect(coordinatorsServiceMock.findAll)
        .toHaveBeenCalledWith();
  });

  it("should return one coordenator by id", async () => {

    coordinatorsServiceMock.findOne.mockResolvedValue(coordinators[0]);

    const result = await controller.findOne(String(1));

    expect(result).toEqual(coordinators[0]);

    expect(coordinatorsServiceMock.findOne)
      .toHaveBeenCalledTimes(1);

    expect(coordinatorsServiceMock.findOne)
      .toHaveBeenCalledWith(1);
  });

  it("should create a new coordinator", async () => {

    const newCoordinator = {
      member_id: 2,
      position: 'Coordenadora Geral',
      description: 'Responsável pela coordenação do projeto',
    }

    const createdCoordinator = {
      id: 2,
      ...newCoordinator
    };

    coordinatorsServiceMock.create.mockResolvedValue(createdCoordinator);

    const result = await controller.create(newCoordinator);

    expect(result).toEqual(createdCoordinator);

    expect(coordinatorsServiceMock.create)
      .toHaveBeenCalledTimes(1);

    expect(coordinatorsServiceMock.create)
      .toHaveBeenCalledWith(newCoordinator);
  });

  it("should update a coordinate", async () => {

    const updatedData = {
      position: "Aluno de Doutorado",
      description: ""
    };

    const updatedCoordinator = {
      id: 1, 
      member_id: 1,
      ...updatedData
    };

    coordinatorsServiceMock.update.mockResolvedValue(updatedCoordinator);

    const result = await controller.update("1", updatedData);

    expect(result).toEqual(updatedCoordinator);

    expect(coordinatorsServiceMock.update)
      .toHaveBeenCalledTimes(1);

    expect(coordinatorsServiceMock.update)
      .toHaveBeenCalledWith(1, updatedData);
  });

  it("should delete a coordinator", async () => {

    coordinatorsServiceMock.delete.mockResolvedValue(coordinators[0]);

    const result = await controller.delete(String(coordinators[0].id));

    expect(result).toEqual(coordinators[0]);

    expect(coordinatorsServiceMock.delete)
      .toHaveBeenCalledTimes(1);

    expect(coordinatorsServiceMock.delete)
      .toHaveBeenCalledWith(coordinators[0].id);
  })
});
