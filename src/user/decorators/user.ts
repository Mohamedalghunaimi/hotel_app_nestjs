/* eslint-disable prettier/prettier */
import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import { Request } from "express";
import { UserPayLoad } from "utils/types";


export const User = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request:Request = ctx.switchToHttp().getRequest();    
    const user = request.user as UserPayLoad;
    
    return user;
  });