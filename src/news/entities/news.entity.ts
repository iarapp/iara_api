import { ApiProperty } from '@nestjs/swagger';

export class News {
  @ApiProperty({ type: 'integer', example: 1 })
  id!: number;

  @ApiProperty({ example: 'Título' })
  title!: string;

  @ApiProperty({ example: 'Resumo' })
  summary!: string;

  @ApiProperty({ example: 'Evento' })
  category!: string;

  @ApiProperty({
    type: String,
    format: 'date-time',
    example: '2026-09-28T12:00:00.000Z',
  })
  publishedAt!: Date;

  @ApiProperty({
    type: String,
    nullable: true,
    example: 'https://example.com/foto.jpg',
  })
  image!: string | null;
}
