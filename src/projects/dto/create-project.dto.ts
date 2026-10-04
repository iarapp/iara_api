import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
} from 'class-validator';

import { HTTP_URL } from '../../common/validation';

export class CreateProjectDto {

    @ApiProperty({ example: 'Detector de X' })
    @IsString()
    @IsNotEmpty()
    title!: string;

    @ApiProperty({ example: 'Descrição do projeto' })
    @IsString()
    @IsNotEmpty()
    description!: string;

    @ApiProperty({ type: 'integer', example: 2025 })
    @IsInt()
    year!: number;

    @ApiProperty({ type: 'integer', description: 'ID de uma pesquisa existente', example: 1 })
    @IsInt()
    researchId!: number;

    @ApiPropertyOptional({
        nullable: true,
        format: 'uri',
        description: 'URL http(s)',
        example: 'https://github.com/org/repo',
    })
    @IsUrl(HTTP_URL)
    @IsOptional()
    repository?: string;

    @ApiPropertyOptional({ default: false })
    @IsBoolean()
    @IsOptional()
    featured?: boolean;

    @ApiPropertyOptional({
        type: 'integer',
        isArray: true,
        uniqueItems: true,
        description:
            'IDs dos membros do projeto. No PATCH: ausente mantém os membros atuais; ' +
            'presente (inclusive `[]`) substitui a lista inteira.',
        example: [1, 2, 3],
    })
    @IsOptional()
    @IsArray()
    @ArrayUnique()
    @IsInt({ each: true })
    membersId?: number[];
};
