/* eslint-disable prettier/prettier */
import { IsNotEmpty, IsString, MaxLength, MinLength } from "class-validator";

export class CreateHotelAmenityDto {

    @IsString()
    @IsNotEmpty()
    @MinLength(3)
    @MaxLength(20)
    name:string;

    @IsString()
    @IsNotEmpty()
    @MinLength(10)
    description:string;
}
