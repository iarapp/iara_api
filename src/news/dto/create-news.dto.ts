import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { 
    IsDateString, 
    IsString, 
    IsNotEmpty, 
    IsOptional,
    IsUrl
} from "class-validator";

import { HTTP_URL } from "../../common/validation";

export class CreateNewsDto {

    @ApiProperty({ example: 'Título' })
    @IsString()
    @IsNotEmpty()
    title!: string;

    @ApiProperty({ example: 'Resumo' })
    @IsString()
    @IsNotEmpty()
    summary!: string;

    @ApiProperty({ description: 'Texto livre', example: 'Evento' })
    @IsString()
    @IsNotEmpty()
    category!: string;

    @ApiProperty({
        format: 'date-time',
        description: 'Data ISO 8601',
        example: '2026-09-28T12:00:00.000Z',
    })
    @IsDateString()
    publishedAt!: string;

    @ApiPropertyOptional({
        nullable: true,
        format: 'uri',
        description: 'URL http(s)',
        example: 'https://example.com/foto.jpg',
    })
    @IsUrl(HTTP_URL)
    @IsOptional()
    image?: string;
};
