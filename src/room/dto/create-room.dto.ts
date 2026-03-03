/* eslint-disable prettier/prettier */
import { RoomType } from ".prisma/client/edge";
import { IsEnum, IsNotEmpty,  IsNumber, Min } from "class-validator";

export class CreateRoomDto {


    @IsEnum(RoomType)
    type:RoomType;
    
    @IsNumber()
    @IsNotEmpty()
    @Min(100)
    price:number;

    
    @IsNumber()
    @IsNotEmpty()
    @Min(1)
    capacity:number;
}
