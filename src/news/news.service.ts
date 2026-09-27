import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

import { CreateNewsDto } from './dto/create-news.dto';
import { UpdateNewsDto } from './dto/update-news.dto';

@Injectable()
export class NewsService {
    constructor(
        private readonly prisma: PrismaService
    ) {}

    async findAll() {
        return await this.prisma.news.findMany();
    }

    async findOne(id: number) {
        return await this.prisma.news.findUnique({
            where: { id }
        });
    }

    async create(data: CreateNewsDto) {
        return await this.prisma.news.create({data});
    };

    async update(id: number, data: UpdateNewsDto) {
        return await this.prisma.news.update({
            where: { id },
            data: data,
        });
    }

    async delete(id: number) {
        return await this.prisma.news.delete({
            where: { id }
        });
    }
}
