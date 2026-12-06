import { IsNotEmpty, IsOptional, IsString, IsNumber, IsBoolean } from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateDestinationDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  location: string;

  @IsString()
  @IsNotEmpty()
  continent: string;

  @IsOptional()
  @Transform(({ value }) => Number(value))
  nights?: number;

  @IsOptional()
  @IsString()
  priceFrom?: string;

  @IsOptional()
  @Transform(({ value }) => Number(value))
  rating?: number;

  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  featured?: boolean;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  highlights?: string;
}

export class UpdateDestinationDto extends CreateDestinationDto {}
