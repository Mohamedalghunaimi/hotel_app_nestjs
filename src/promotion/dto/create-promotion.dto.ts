/* eslint-disable prettier/prettier */
import { Type } from "class-transformer";
import { IsNumber, IsString, Max, Min,IsDate, IsNotEmpty, MinDate } from "class-validator";
export class CreatePromotionDto {
    
    
    @IsDate()
    @IsNotEmpty()
    @Type(()=>Date)
    @MinDate(new Date())
    startDate: Date;


    @IsDate()
    @IsNotEmpty()
    @Type(()=>Date)
    endDate: Date;    


    @IsString()
    @IsNotEmpty()   
    description: string;
    
    @IsNumber()
    @Min(0)
    @Max(100)       
    discount: number;


    @IsString()
    @IsNotEmpty() 
    hotelId: string;
}
