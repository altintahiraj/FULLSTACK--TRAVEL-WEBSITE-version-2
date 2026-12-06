import { IsNotEmpty, IsString, IsNumber, IsOptional } from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateBookingDto {
  @IsString() @IsNotEmpty()
  destinationTitle: string;

  @Transform(({ value }) => Number(value))
  @IsNumber()
  destinationId: number;

  @IsString() @IsNotEmpty()
  checkIn: string;

  @IsString() @IsNotEmpty()
  checkOut: string;

  @Transform(({ value }) => Number(value))
  @IsNumber()
  guests: number;

  @IsOptional()
  @Transform(({ value }) => Number(value))
  totalPrice?: number;

  @IsOptional() @IsString()
  paymentIntentId?: string;
}

export class CreatePaymentIntentDto {
  @IsNumber() @Transform(({ value }) => Number(value))
  amount: number;       // in pence/cents

  @IsString() @IsNotEmpty()
  destinationTitle: string;

  @Transform(({ value }) => Number(value))
  @IsNumber()
  destinationId: number;

  @IsString() @IsNotEmpty()
  checkIn: string;

  @IsString() @IsNotEmpty()
  checkOut: string;

  @Transform(({ value }) => Number(value))
  @IsNumber()
  guests: number;
}
