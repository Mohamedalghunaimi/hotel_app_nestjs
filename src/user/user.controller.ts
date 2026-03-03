/* eslint-disable prettier/prettier */
import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req, Res } from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { LocalGuard } from './local/local.guard';
import type { Request, Response } from 'express';
import { User } from '@prisma/client';
import { GoogleGuard } from './google/google.guard';
import { ConfigService } from '@nestjs/config';
import { JwtGuard } from './jwt/jwt.guard';

@Controller('user')
export class UserController {
  constructor(
    private readonly userService: UserService,
    private readonly config:ConfigService
  ) {}

  @Post("auth/register")
  create(@Body() createUserDto: CreateUserDto) {
    return this.userService.create(createUserDto);
  }

  @Post("auth/login")
  @UseGuards(LocalGuard)
  public async login(
    @Req() req:Request,
    @Res({passthrough:true}) res:Response
  ) {
    const user = req.user as User ;
    const accessToken = await this.userService.signIn(user);
    res.cookie('accessToken',accessToken,
      {
        httpOnly:true,
        secure:process.env.NODE_ENV==='production',
        sameSite:"lax",
        maxAge:1000*60*60*24,
        path:"/"
      }
    )

    return {
      message:"logging operation is done"
    }


  }
  @Get("auth/google")
  @UseGuards(GoogleGuard)
  public loginWithGoogle() {

  }

  @Get("auth/google/callback")
  @UseGuards(GoogleGuard)
  public async  googleAuthRedirect(@Req() req:Request,@Res() res:Response) {
   const user = req.user as User ;
    const accessToken = await this.userService.signIn(user);
    res.cookie('accessToken',accessToken,
      {
        httpOnly:true,
        secure:process.env.NODE_ENV==='production',
        sameSite:"lax",
        maxAge:1000*60*60*24,
        path:"/"
      }
    )
    return res.redirect(this.config.get<string>("CLIENT_DOMAIN") as string)

  }
  @Get()
  @UseGuards(JwtGuard)
  findAll() {
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.userService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.userService.update(+id, updateUserDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.userService.remove(+id);
  }


}
