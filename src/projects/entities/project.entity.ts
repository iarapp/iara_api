import { ApiProperty } from '@nestjs/swagger';

export class Project {
  @ApiProperty({ type: 'integer', example: 1 })
  id!: number;

  @ApiProperty({ type: 'integer', example: 1 })
  researchId!: number;

  @ApiProperty({ example: 'Detector de X' })
  title!: string;

  @ApiProperty({ example: 'Descrição do projeto' })
  description!: string;

  @ApiProperty({ type: 'integer', example: 2025 })
  year!: number;

  @ApiProperty({
    type: String,
    nullable: true,
    example: 'https://github.com/org/repo',
  })
  repository!: string | null;

  @ApiProperty({ example: false })
  featured!: boolean;
}
