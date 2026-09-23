import { beforeEach, describe, expect, it, vi } from 'vitest';

import { NewsController } from '../news.controller';
import { NewsService } from '../news.service';

import { CreateNewsDto } from '../dto/create-news.dto';
import { UpdateNewsDto } from '../dto/update-news.dto';

describe('NewsController', () => {
  let controller: NewsController;

  const serviceMock = {
    findAll: vi.fn(),
    findOne: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();

    controller = new NewsController(
      serviceMock as unknown as NewsService,
    );
  });

  describe('findAll', () => {
    it('should return all news', async () => {
      const news = [
        {
          id: 1,
          title: 'Primeira notícia',
          summary: 'Resumo da notícia',
          category: 'Pesquisa',
          publishedAt: new Date(),
          image: null,
        },
        {
          id: 2,
          title: 'Segunda notícia',
          summary: 'Outro resumo',
          category: 'Eventos',
          publishedAt: new Date(),
          image: 'image.jpg',
        },
      ];

      serviceMock.findAll.mockResolvedValue(news);

      const result = await controller.findAll();

      expect(result).toEqual(news);

      expect(serviceMock.findAll).toHaveBeenCalledTimes(1);
      expect(serviceMock.findAll).toHaveBeenCalledWith();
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

      serviceMock.findOne.mockResolvedValue(news);

      const result = await controller.findOne(1);

      expect(result).toEqual(news);

      expect(serviceMock.findOne).toHaveBeenCalledTimes(1);
      expect(serviceMock.findOne).toHaveBeenCalledWith(1);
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
      };

      serviceMock.create.mockResolvedValue(createdNews);

      const result = await controller.create(data);

      expect(result).toEqual(createdNews);

      expect(serviceMock.create).toHaveBeenCalledTimes(1);
      expect(serviceMock.create).toHaveBeenCalledWith(data);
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

      serviceMock.update.mockResolvedValue(updatedNews);

      const result = await controller.update(1, data);

      expect(result).toEqual(updatedNews);

      expect(serviceMock.update).toHaveBeenCalledTimes(1);
      expect(serviceMock.update).toHaveBeenCalledWith(1, data);
    });
  });

  describe('delete', () => {
    it('should delete a news', async () => {
      const deletedNews = {
        id: 1,
        title: 'Notícia removida',
        summary: 'Resumo da notícia',
        category: 'Pesquisa',
        publishedAt: new Date(),
        image: null,
      };

      serviceMock.delete.mockResolvedValue(deletedNews);

      const result = await controller.delete(1);

      expect(result).toEqual(deletedNews);

      expect(serviceMock.delete).toHaveBeenCalledTimes(1);
      expect(serviceMock.delete).toHaveBeenCalledWith(1);
    });
  });
});