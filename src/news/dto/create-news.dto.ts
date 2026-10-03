import { 
    IsDateString, 
    IsString, 
    IsNotEmpty, 
    IsOptional,
    IsUrl
} from "class-validator";

import { HTTP_URL } from "../../common/validation";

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

    @IsUrl(HTTP_URL)
    @IsOptional()
    image?: string;
};