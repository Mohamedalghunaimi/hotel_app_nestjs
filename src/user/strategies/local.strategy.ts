/* eslint-disable prettier/prettier */
import { PassportStrategy } from "@nestjs/passport";
import { Strategy } from "passport-local";
import { UserService } from "../user.service";
import { Injectable } from "@nestjs/common";

@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy) {

    constructor(private readonly userService:UserService) {
        super({usernameField:"email"})
    }

    public async validate(email:string,password:string) {
        const newUser = await this.userService.validateUser({email,password});
        return newUser
    }

}