/* eslint-disable prettier/prettier */
import { Type } from "class-transformer";
import { IsDate, IsNotEmpty, IsString, IsUUID, MinDate } from "class-validator";

export class CreateBookingDto {


    @IsDate()
    @IsNotEmpty()
    @Type(()=>Date)
    @MinDate(new Date())
    startDate: Date;


    @IsDate()
    @IsNotEmpty()
    @Type(()=>Date)
    endDate: Date;
    
    @IsNotEmpty()
    @IsString() 
    @IsUUID()
    hotelId: string;
    
    @IsNotEmpty()
    @IsString() 
    @IsUUID()
    roomId: string;
}
