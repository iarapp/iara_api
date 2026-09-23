import { 
    IsDateString, 
    IsString, 
    IsNotEmpty, 
    IsOptional 
} from "class-validator";

export class CreateNewsDto {

    @IsString()
    @IsNotEmpty()
    title!: string;

    @IsString()
    @IsNotEmpty()
    summary!: string;

    @IsString()
    @IsNotEmpty()
    category!: string;

    @IsDateString()
    publishedAt!: string;

    @IsString()
    @IsOptional()
    image?: string;
};