/* eslint-disable prettier/prettier */

import { IsEmail, IsNotEmpty, IsString } from "class-validator"


export class GoogleLoginDto {
    @IsEmail()
    @IsString()
    name:string
    
    @IsEmail()
    @IsString()
    @IsNotEmpty()
    email:string
}