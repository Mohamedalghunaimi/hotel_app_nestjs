/* eslint-disable prettier/prettier */
import { IsNotEmpty, IsUUID } from "class-validator";
import { Max } from "class-validator/types/decorator/number/Max";
import { Min } from "class-validator/types/decorator/number/Min";
import { IsNumber } from "class-validator/types/decorator/typechecker/IsNumber";
import { IsString } from "class-validator/types/decorator/typechecker/IsString";

export class CreateReviewDto {
    @IsNumber()
    @Min(1)
    @Max(5)     
    rating: number;
    
    @IsString()
    @IsNotEmpty()

    comment : string;
    
    @IsString()
    @IsNotEmpty()
    @IsUUID()
    hotelId : string;
}
