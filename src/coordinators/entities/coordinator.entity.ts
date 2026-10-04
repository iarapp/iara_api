import { ApiProperty } from '@nestjs/swagger';

import { Member } from '../../members/entities/member.entity';

export class Coordinator {
  @ApiProperty({ type: 'integer', example: 1 })
  id!: number;

  @ApiProperty({ type: 'integer', example: 1 })
  memberId!: number;

  @ApiProperty({ example: 'Coordenador geral' })
  position!: string;

  @ApiProperty({ example: 'Texto de apresentação' })
  description!: string;
}

export class CoordinatorWithMember extends Coordinator {
  @ApiProperty({ type: () => Member })
  member!: Member;
}
