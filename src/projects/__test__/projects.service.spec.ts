import { describe, beforeEach, expect, it, vi } from 'vitest';
import { ProjectsService } from '../projects.service';

describe('ProjectsService', () => {
  let service: ProjectsService;

  const prismaMock = {
    project: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    memberProject: {
      findMany: vi.fn(),
    }
  };

  const projects = [
    {
      id: 1,
      title: 'Atlas Digital',
      description:
        'Plataforma para organização e consulta de documentos digitais.',
      category: 'Tecnologia',
      year: 2024,
      repository: 'https://github.com/example/atlas-digital',
      featured: true,
    },
    {
      id: 2,
      title: 'EcoTrack',
      description:
        'Sistema de monitoramento de consumo e sustentabilidade ambiental.',
      category: 'Meio Ambiente',
      year: 2025,
      repository: 'https://github.com/example/ecotrack',
      featured: false,
    },
    {
      id: 3,
      title: 'Nexus Learn',
      description:
        'Ambiente virtual para gerenciamento de atividades educacionais.',
      category: 'Educação',
      year: 2023,
      repository: null,
      featured: true,
    },
    {
      id: 4,
      title: 'DataPulse',
      description:
        'Dashboard interativo para visualização de indicadores estatísticos.',
      category: 'Dados',
      year: 2025,
      repository: 'https://github.com/example/datapulse',
      featured: false,
    },
    {
      id: 5,
      title: 'Smart Garden',
      description:
        'Sistema automatizado para monitoramento de hortas inteligentes.',
      category: 'Internet das Coisas',
      year: 2026,
      repository: 'https://github.com/example/smart-garden',
      featured: false,
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();

    service = new ProjectsService(prismaMock as any);
  });

  describe('findAll', () => {
    it('should return all projects', async () => {
      prismaMock.project.findMany.mockResolvedValue(projects);

      const result = await service.findAll();

      expect(result).toEqual(projects);

      expect(prismaMock.project.findMany).toHaveBeenCalledTimes(1);

      expect(prismaMock.project.findMany).toHaveBeenCalledWith();
    });
  });

  describe('findOne', () => {
    it('should return a project by id', async () => {
      prismaMock.project.findUnique.mockResolvedValue(projects[0]);

      const result = await service.findOne(1);

      expect(result).toEqual(projects[0]);

      expect(prismaMock.project.findUnique).toHaveBeenCalledTimes(1);

      expect(prismaMock.project.findUnique).toHaveBeenCalledWith({
        where: {
          id: 1,
        },
      });
    });
  });

  describe('findByTitle', () => {
    it('should return projects by title', async () => {
      const filteredProject = projects[0];

      prismaMock.project.findMany.mockResolvedValue([filteredProject]);

      const result = await service.findByTitle(filteredProject.title);

      expect(result).toEqual([filteredProject]);

      expect(prismaMock.project.findMany).toHaveBeenCalledTimes(1);

      expect(prismaMock.project.findMany).toHaveBeenCalledWith({
        where: {
          title: filteredProject.title,
        },
      });
    });
  });

  describe('findByMemberName', () => {
    it('should return all projects related to a member', async () => {
      const memberName = 'John Smith'

      prismaMock.memberProject.findMany.mockResolvedValue([{
        project: projects[0]
      }]);

      const result = await service.findByMemberName(memberName);

      expect(result).toEqual([projects[0]]);

      expect(prismaMock.memberProject.findMany)
        .toHaveBeenCalledTimes(1);

      expect(prismaMock.memberProject.findMany)
        .toHaveBeenCalledWith({
          where: {
              member: {
                  name: memberName,
              },
          },
          include: {
              project: true,
          },
      });
    });
  });

  describe('create', () => {
    it('should create a new project', async () => {

      const newProject = {
        title: 'Atlas Digital',
        description: 'Plataforma para organização e consulta de documentos digitais.',
        year: 2024,
        researchId: 1,
        repository: 'https://github.com/example/atlas-digital',
        featured: true,
      };

      const createdProject = {
        id: 1,
        ...newProject,
      }

      prismaMock.project.create.mockResolvedValue(createdProject);

      const result = await service.create(newProject);

      expect(result).toEqual(createdProject);

      expect(prismaMock.project.create)
        .toHaveBeenCalledTimes(1);

      expect(prismaMock.project.create)
        .toHaveBeenCalledWith({
          data: {
            title: newProject.title,
            description: newProject.description,
            year: newProject.year,
            repository: newProject.repository,
            featured: newProject.featured,
            research: { connect: { id: 1 } },
            members: undefined,
          },
        });
    });

    it('should link the given members when creating a project', async () => {

      prismaMock.project.create.mockResolvedValue({ id: 1 });

      await service.create({
        title: 'Atlas Digital',
        description: 'Plataforma.',
        year: 2024,
        researchId: 1,
        membersId: [3, 4],
      });

      expect(prismaMock.project.create.mock.calls[0][0].data.members)
        .toEqual({
          create: [
            { member: { connect: { id: 3 } } },
            { member: { connect: { id: 4 } } },
          ],
        });
    });

    describe('update', () => {
      it('should update a project', async () => {

        const changes = {
          title: 'Perseu Digital',
          year: 2025,
        };

        const updatedProject = {
          id: 1,
          ...changes,
        }
        
        prismaMock.project.update.mockResolvedValue(updatedProject);

        const result = await service.update(1, changes);

        expect(result).toEqual(updatedProject);

        expect(prismaMock.project.update)
          .toHaveBeenCalledTimes(1);

        expect(prismaMock.project.update)
          .toHaveBeenCalledWith({
            where: { id: 1 },
            data: {
              title: 'Perseu Digital',
              description: undefined,
              year: 2025,
              repository: undefined,
              featured: undefined,
              research: undefined,
              members: undefined,
            }
          });
      });

      it('should replace the linked members when membersId is sent', async () => {

        prismaMock.project.update.mockResolvedValue({ id: 1 });

        await service.update(1, { researchId: 2, membersId: [5] });

        const { data } = prismaMock.project.update.mock.calls[0][0];

        expect(data.research).toEqual({ connect: { id: 2 } });
        expect(data.members).toEqual({
          deleteMany: {},
          create: [{ member: { connect: { id: 5 } } }],
        });
      });

      describe('delete', () => {
        it('should delete a project', async () => {

          prismaMock.project.delete.mockResolvedValue(projects[0]);

          const result = await service.delete(1);

          expect(result).toEqual(projects[0]);

          expect(prismaMock.project.delete)
            .toHaveBeenCalledTimes(1);

          expect(prismaMock.project.delete)
            .toHaveBeenCalledWith({ where: { id: 1 } });
        });
      })
    });
  });
});