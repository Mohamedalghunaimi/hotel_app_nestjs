/* eslint-disable prettier/prettier */
import { IsString, IsNotEmpty, MinLength, MaxLength } from "class-validator";

export class CreateRoomAmenityDto {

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
