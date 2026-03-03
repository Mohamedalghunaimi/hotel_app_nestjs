/* eslint-disable prettier/prettier */
import { PaymentMethod } from "@prisma/client";
import {  IsEnum, IsNotEmpty,  IsString, IsUUID, } from "class-validator";

export class CreatePaymentDto {

    

    @IsString()
    @IsNotEmpty()
    @IsUUID()
    bookingId: string;



    
    @IsEnum(PaymentMethod)
    method:PaymentMethod;



}
