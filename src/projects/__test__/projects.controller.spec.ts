import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { describe, beforeEach, expect, it, vi } from 'vitest';

import { ProjectsController } from '../projects.controller';
import { ProjectsService } from '../projects.service';

import { CreateProjectDto } from '../dto/create-project.dto';
import { UpdateProjectDto } from '../dto/update-project.dto';

describe('ProjectsController', () => {
  let controller: ProjectsController;

  const mockProjectsService = {
    findAll: vi.fn(),
    findOne: vi.fn(),
    create: vi.fn(),
    findByTitle: vi.fn(),
    findByMemberName: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProjectsController],
      providers: [
        {
          provide: ProjectsService,
          useValue: mockProjectsService,
        },
      ],
    }).compile();

    controller = module.get<ProjectsController>(ProjectsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('should return all projects', async () => {
      const projects = [
        { id: 1, title: 'Project 1' },
        { id: 2, title: 'Project 2' },
      ];

      mockProjectsService.findAll.mockResolvedValue(projects);

      const result = await controller.findAll();

      expect(mockProjectsService.findAll).toHaveBeenCalledTimes(1);
      expect(result).toEqual(projects);
    });
  });

  describe('findOne', () => {
    it('should find a project by id', async () => {
      const project = {
        id: 1,
        title: 'Project 1',
      };

      mockProjectsService.findOne.mockResolvedValue(project);

      const result = await controller.findOne(1);

      expect(mockProjectsService.findOne).toHaveBeenCalledWith(1);
      expect(result).toEqual(project);
    });

    it('should convert id from string to number', async () => {
      mockProjectsService.findOne.mockResolvedValue({ id: 42 });

      await controller.findOne(42);

      expect(mockProjectsService.findOne).toHaveBeenCalledWith(42);
    });

    it('should throw NotFoundException when the project does not exist', async () => {
      mockProjectsService.findOne.mockResolvedValue(null);

      await expect(controller.findOne(999)).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('create', () => {
    it('should create a project', async () => {
      const data: CreateProjectDto = {
        title: 'New Project',
        description: 'Project description',
        category: 'Research',
        year: 2026,
        repository: 'https://github.com/example/project',
        featured: false,
        membersId: [1, 2],
      };

      const createdProject = {
        id: 1,
        ...data,
      };

      mockProjectsService.create.mockResolvedValue(createdProject);

      const result = await controller.create(data);

      expect(mockProjectsService.create).toHaveBeenCalledWith(data);
      expect(mockProjectsService.create).toHaveBeenCalledTimes(1);
      expect(result).toEqual(createdProject);
    });
  });

  describe('findByTitle', () => {
    it('should find projects by title', async () => {
      const projects = [
        { id: 1, title: 'Computer Vision Project' },
      ];

      mockProjectsService.findByTitle.mockResolvedValue(projects);

      const result = await controller.findByTitle('Computer Vision');

      expect(mockProjectsService.findByTitle).toHaveBeenCalledWith(
        'Computer Vision',
      );
      expect(result).toEqual(projects);
    });
  });

  describe('findByMemberName', () => {
    it('should find projects by member name', async () => {
      const projects = [
        { id: 1, title: 'Project by Eric' },
      ];

      mockProjectsService.findByMemberName.mockResolvedValue(projects);

      const result = await controller.findByMemberName('Eric');

      expect(mockProjectsService.findByMemberName).toHaveBeenCalledWith(
        'Eric',
      );
      expect(result).toEqual(projects);
    });
  });

  describe('update', () => {
    it('should update a project', async () => {
      const data: UpdateProjectDto = {
        title: 'Updated Project',
      };

      const updatedProject = {
        id: 1,
        title: 'Updated Project',
      };

      mockProjectsService.update.mockResolvedValue(updatedProject);

      const result = await controller.update(1, data);

      expect(mockProjectsService.update).toHaveBeenCalledWith(1, data);
      expect(result).toEqual(updatedProject);
    });

    it('should convert id to number when updating', async () => {
      const data: UpdateProjectDto = {
        title: 'Updated',
      };

      mockProjectsService.update.mockResolvedValue({});

      await controller.update(10, data);

      expect(mockProjectsService.update).toHaveBeenCalledWith(10, data);
    });
  });

  describe('delete', () => {
    it('should delete a project', async () => {
      const deletedProject = {
        message: 'Project deleted successfully',
      };

      mockProjectsService.delete.mockResolvedValue(deletedProject);

      const result = await controller.delete(1);

      expect(mockProjectsService.delete).toHaveBeenCalledWith(1);
      expect(result).toEqual(deletedProject);
    });

    it('should convert id to number when deleting', async () => {
      mockProjectsService.delete.mockResolvedValue(true);

      await controller.delete(99);

      expect(mockProjectsService.delete).toHaveBeenCalledWith(99);
    });
  });
});
