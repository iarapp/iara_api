import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsArray
} from 'class-validator';

export class CreateProjectDto {

    @IsString()
    @IsNotEmpty()
    title!: string;

    @IsString()
    @IsNotEmpty()
    description!: string;

    @IsString()
    @IsNotEmpty()
    category!: string;

    @IsInt()
    year!: number;

    @IsString()
    @IsOptional()
    repository?: string;

    @IsBoolean()
    featured!: boolean;

    @IsOptional()
    @IsArray()
    @IsInt({ each: true })
    membersId!: number[];
};