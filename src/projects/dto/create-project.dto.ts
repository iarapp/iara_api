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

    @IsString()
    @IsNotEmpty()
    title!: string;

    @IsString()
    @IsNotEmpty()
    description!: string;

    @IsInt()
    year!: number;

    @IsInt()
    researchId!: number;

    @IsUrl(HTTP_URL)
    @IsOptional()
    repository?: string;

    @IsBoolean()
    @IsOptional()
    featured?: boolean;

    @IsOptional()
    @IsArray()
    @ArrayUnique()
    @IsInt({ each: true })
    membersId?: number[];
};
