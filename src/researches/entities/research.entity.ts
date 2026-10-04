import { ApiProperty } from '@nestjs/swagger';

export class Research {
  @ApiProperty({ type: 'integer', example: 1 })
  id!: number;

  @ApiProperty({ example: 'Visão computacional' })
  title!: string;
}
