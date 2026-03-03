/* eslint-disable prettier/prettier */

import { IsNotEmpty } from "class-validator/types/decorator/common/IsNotEmpty";
import { Max } from "class-validator/types/decorator/number/Max";
import { Min } from "class-validator/types/decorator/number/Min";
import { MaxLength } from "class-validator/types/decorator/string/MaxLength";
import { MinLength } from "class-validator/types/decorator/string/MinLength";
import { IsNumber } from "class-validator/types/decorator/typechecker/IsNumber";
import { IsString } from "class-validator/types/decorator/typechecker/IsString";


export class CreateHotelDto {
    @IsString()
    @IsNotEmpty()
    @MinLength(3)
    @MaxLength(15)
    name: string;

    @IsString()
    @IsNotEmpty()
    @MinLength(10)
    address: string;

    @IsString()
    @IsNotEmpty()
    city: string;
    @IsString()
    @IsNotEmpty()
    country: string
    @IsNumber()
    @Min(1)
    @Max(5)         
    starRating: number;
    @IsString()
    @IsNotEmpty()
    @MinLength(10)
    description: string;

}
