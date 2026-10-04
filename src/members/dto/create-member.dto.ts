import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
    ArrayUnique,
    IsArray,
    IsInt,
    IsNotEmpty,
    IsOptional,
    IsString,
    IsUrl,
} from "class-validator";

import { HTTP_URL } from "../../common/validation";

export class CreateMemberDto {

    @ApiProperty({ example: 'Ana Souza' })
    @IsString()
    @IsNotEmpty()
    name!: string;

    @ApiPropertyOptional({ nullable: true, example: 'Mestrado' })
    @IsString()
    @IsOptional()
    @IsNotEmpty()
    academicLevel?: string;

    @ApiPropertyOptional({ type: 'integer', nullable: true, example: 2024 })
    @IsInt()
    @IsOptional()
    entryYear?: number;

    @ApiPropertyOptional({ nullable: true, example: 'Pesquisadora' })
    @IsString()
    @IsOptional()
    @IsNotEmpty()
    role?: string;

    @ApiPropertyOptional({
        nullable: true,
        format: 'uri',
        description: 'URL http(s)',
        example: 'https://linkedin.com/in/ana',
    })
    @IsUrl(HTTP_URL)
    @IsOptional()
    linkedin?: string;

    @ApiPropertyOptional({
        nullable: true,
        format: 'uri',
        description: 'URL http(s)',
        example: 'http://lattes.cnpq.br/123',
    })
    @IsUrl(HTTP_URL)
    @IsOptional()
    lattes?: string;

    @ApiPropertyOptional({
        type: 'integer',
        isArray: true,
        uniqueItems: true,
        description:
            'IDs das linhas de pesquisa (já cadastradas) do membro. No PATCH: ausente mantém ' +
            'as pesquisas atuais; presente (inclusive `[]`) substitui a lista inteira.',
        example: [1, 2],
    })
    @IsOptional()
    @IsArray()
    @ArrayUnique()
    @IsInt({ each: true })
    researchesId?: number[];
}
