import { describe, it, expect, beforeEach, vi } from 'vitest';

import { NewsService } from '../news.service';
import { PrismaService } from '../../prisma/prisma.service';

import { CreateNewsDto } from '../dto/create-news.dto';
import { UpdateNewsDto } from '../dto/update-news.dto';

describe('NewsService', () => {
  let service: NewsService;

  const prismaMock = {
    news: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();

    service = new NewsService(
      prismaMock as unknown as PrismaService,
    );
  });

  describe('findAll', () => {
    it('should return all news', async () => {
      const news = [
        {
          id: 1,
          title: 'Primeira notícia',
          summary: 'Resumo da primeira notícia',
          category: 'Pesquisa',
          publishedAt: new Date(),
          image: null,
        },
        {
          id: 2,
          title: 'Segunda notícia',
          summary: 'Resumo da segunda notícia',
          category: 'Eventos',
          publishedAt: new Date(),
          image: 'image.jpg',
        },
      ];

      prismaMock.news.findMany.mockResolvedValue(news);

      const result = await service.findAll();

      expect(result).toEqual(news);
      expect(prismaMock.news.findMany).toHaveBeenCalledTimes(1);
      expect(prismaMock.news.findMany).toHaveBeenCalledWith();
    });
  });

  describe('findOne', () => {
    it('should return a news by id', async () => {
      const news = {
        id: 1,
        title: 'Primeira notícia',
        summary: 'Resumo da notícia',
        category: 'Pesquisa',
        publishedAt: new Date(),
        image: null,
      };

      prismaMock.news.findUnique.mockResolvedValue(news);

      const result = await service.findOne(1);

      expect(result).toEqual(news);

      expect(prismaMock.news.findUnique).toHaveBeenCalledTimes(1);
      expect(prismaMock.news.findUnique).toHaveBeenCalledWith({
        where: {
          id: 1,
        },
      });
    });

    it('should return null when news does not exist', async () => {
      prismaMock.news.findUnique.mockResolvedValue(null);

      const result = await service.findOne(999);

      expect(result).toBeNull();

      expect(prismaMock.news.findUnique).toHaveBeenCalledWith({
        where: {
          id: 999,
        },
      });
    });
  });

  describe('create', () => {
    it('should create a news', async () => {
      const data: CreateNewsDto = {
        title: 'Nova notícia',
        summary: 'Resumo da nova notícia',
        category: 'Pesquisa',
        publishedAt: '2026-09-23T10:00:00.000Z',
        image: 'image.jpg',
      };

      const createdNews = {
        id: 1,
        ...data,
        publishedAt: new Date(data.publishedAt),
      };

      prismaMock.news.create.mockResolvedValue(createdNews);

      const result = await service.create(data);

      expect(result).toEqual(createdNews);

      expect(prismaMock.news.create).toHaveBeenCalledTimes(1);
      expect(prismaMock.news.create).toHaveBeenCalledWith({
        data: { ...data, publishedAt: new Date(data.publishedAt) },
      });
    });

    it('should create a news without image', async () => {
      const data: CreateNewsDto = {
        title: 'Nova notícia',
        summary: 'Resumo da nova notícia',
        category: 'Eventos',
        publishedAt: '2026-09-23T10:00:00.000Z',
      };

      const createdNews = {
        id: 1,
        ...data,
        image: null,
        publishedAt: new Date(data.publishedAt),
      };

      prismaMock.news.create.mockResolvedValue(createdNews);

      const result = await service.create(data);

      expect(result).toEqual(createdNews);

      expect(prismaMock.news.create).toHaveBeenCalledWith({
        data: { ...data, publishedAt: new Date(data.publishedAt) },
      });
    });
  });

  it('should convert a date-only publishedAt to a Date', async () => {
    prismaMock.news.create.mockResolvedValue({});

    await service.create({
      title: 'T',
      summary: 'S',
      category: 'C',
      publishedAt: '2026-09-28',
    });

    expect(prismaMock.news.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        publishedAt: new Date('2026-09-28'),
      }),
    });
  });

  describe('update', () => {
    it('should update a news', async () => {
      const data: UpdateNewsDto = {
        title: 'Título atualizado',
      };

      const updatedNews = {
        id: 1,
        title: 'Título atualizado',
        summary: 'Resumo da notícia',
        category: 'Pesquisa',
        publishedAt: new Date(),
        image: null,
      };

      prismaMock.news.update.mockResolvedValue(updatedNews);

      const result = await service.update(1, data);

      expect(result).toEqual(updatedNews);

      expect(prismaMock.news.update).toHaveBeenCalledTimes(1);
      expect(prismaMock.news.update).toHaveBeenCalledWith({
        where: {
          id: 1,
        },
        data,
      });
    });

    it('should update multiple fields', async () => {
      const data: UpdateNewsDto = {
        title: 'Novo título',
        summary: 'Novo resumo',
        category: 'Eventos',
      };

      const updatedNews = {
        id: 1,
        ...data,
        publishedAt: new Date(),
        image: null,
      };

      prismaMock.news.update.mockResolvedValue(updatedNews);

      const result = await service.update(1, data);

      expect(result).toEqual(updatedNews);

      expect(prismaMock.news.update).toHaveBeenCalledWith({
        where: {
          id: 1,
        },
        data,
      });
    });
  });

  describe('delete', () => {
    it('should delete a news', async () => {
      const deletedNews = {
        id: 1,
        title: 'Notícia removida',
        summary: 'Resumo',
        category: 'Pesquisa',
        publishedAt: new Date(),
        image: null,
      };

      prismaMock.news.delete.mockResolvedValue(deletedNews);

      const result = await service.delete(1);

      expect(result).toEqual(deletedNews);

      expect(prismaMock.news.delete).toHaveBeenCalledTimes(1);
      expect(prismaMock.news.delete).toHaveBeenCalledWith({
        where: {
          id: 1,
        },
      });
    });
  });
});