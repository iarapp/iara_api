import { ApiProperty } from '@nestjs/swagger';

import { Research } from '../../researches/entities/research.entity';

export class Member {
  @ApiProperty({ type: 'integer', example: 1 })
  id!: number;

  @ApiProperty({ example: 'Ana Souza' })
  name!: string;

  @ApiProperty({ type: String, nullable: true, example: 'Mestrado' })
  academicLevel!: string | null;

  @ApiProperty({ type: 'integer', nullable: true, example: 2024 })
  entryYear!: number | null;

  @ApiProperty({ type: String, nullable: true, example: 'Pesquisadora' })
  role!: string | null;

  @ApiProperty({
    type: String,
    nullable: true,
    example: 'https://linkedin.com/in/ana',
  })
  linkedin!: string | null;

  @ApiProperty({
    type: String,
    nullable: true,
    example: 'http://lattes.cnpq.br/123',
  })
  lattes!: string | null;
}

export class MemberWithResearches extends Member {
  @ApiProperty({ type: () => [Research] })
  researches!: Research[];
}
