/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable prettier/prettier */
import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import * as bcrypt from 'bcryptjs';
import * as crypto from "crypto";
import { MailService } from 'src/mail/mail.service';
import { LoginDto } from './dto/login.dto';
import { JwtService } from '@nestjs/jwt';
import { User } from '@prisma/client';
import { GoogleLoginDto } from './dto/google_login.dto';

@Injectable()
export class UserService {
  constructor(
    private readonly prisma : PrismaService,
    private readonly mailService:MailService,
    private readonly jwt:JwtService
  ) {}
  public async create(createUserDto: CreateUserDto) {
    const {email,name,password} = createUserDto;
    const user = await this.prisma.user.findUnique({where:{email}}) ;
    if(user) {
      throw new BadRequestException("account is already exist")
    }
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password,salt);
    const newUser = await this.prisma.user.create({
      data:{
        email,
        name,
        password:hashedPassword
      }
    })
    const {hashedToken,verifiactionToken} = this.generateToken()
    await this.sendToEmail(email,verifiactionToken)



    await this.prisma.verifcationToken.create({
      data:{
        token:hashedToken,
        userId:newUser.id,
        expiresIn:new Date(Date.now() + 1000*15*60)
      }
    })


    return {
      message:"please check your email"
    }



  }

  public async verifyEmail(token:string) {
    const modifiedToken = this.hashToken(token)
    const verifcationToken= await this.prisma.verifcationToken.findUnique({where:{token:modifiedToken}})
    if(!verifcationToken) {
      throw new BadRequestException("token is invalid")
    }
    if(verifcationToken.expiresIn < new Date()) {
      await this.prisma.verifcationToken.delete({
        where:{token:modifiedToken}
      })
      throw new BadRequestException("token is invalid")
    }
    await this.prisma.user.update({
      where:{id:verifcationToken.userId},
      data:{
        isVerified:true
      }
    })
    await this.prisma.verifcationToken.delete({
      where:{token:modifiedToken}
    })

    return {
      message:"email is verified successfully!"
    }


  }
  public async validateUser({email,password}:LoginDto) {
    const user = await this.prisma.user.findUnique({where:{email}});
    if(!user) {
      throw new UnauthorizedException("invalid inputs")
    }
    const isMatch = await bcrypt.compare(password,user.password as string );
    if(!isMatch) {
      throw new UnauthorizedException("invalid inputs")
    }
    if(!user.isVerified) {
      const token = await this.prisma.verifcationToken.findUnique({where:{userId:user.id}})
      if(!token) {
        const {hashedToken,verifiactionToken} = this.generateToken()
        await this.sendToEmail(email,verifiactionToken)
        await this.prisma.verifcationToken.create({
          data:{
            token:hashedToken,
            userId:user.id,
            expiresIn: new Date(Date.now() + 1000*60*15)
          }
        })
      }
      if(token && token?.expiresIn < new Date()) {
        const {hashedToken,verifiactionToken} = this.generateToken()
        await this.sendToEmail(email,verifiactionToken)
        await this.prisma.verifcationToken.delete({where:{userId:user.id}})
        await this.prisma.verifcationToken.create({
          data:{
            token:hashedToken,
            userId:user.id,
            expiresIn: new Date(Date.now() + 1000*60*15)
          }
        })
      }
      throw new BadRequestException("please check your email")

      
    }
    const {password:_,...result} = user
    
    return result

    
  }

  public async signIn(user:User) {
    const payload = {
      id:user.id,
      name:user.name,
      role:user.role
    }
    const accessToken = await this.jwt.signAsync(payload);
    return accessToken

    

  }
  public async validateUserFromGoogle({email,name}:GoogleLoginDto) {
    const user = await this.prisma.user.findUnique({where:{email}})
    if(!user) {
      const newUser = await this.prisma.user.create({
        data:{
          isVerified:true,
          name,
          email
        }
      })
      return newUser
    }
    return user

  }

  findAll() {
    return `This action returns all user`;
  }

  findOne(id: number) {
    return `This action returns a #${id} user`;
  }

  update(id: number, updateUserDto: UpdateUserDto) {
    return `This action updates a #${id} user`;
  }

  remove(id: number) {
    return `This action removes a #${id} user`;
  }

  private  hashToken (token:string) {
    return crypto.createHash("sha256").update(token).digest("hex")

  }
  private generateToken () {
    const verifiactionToken= crypto.randomBytes(32).toString("hex");
    const hashedToken = this.hashToken(verifiactionToken);

    return {hashedToken,verifiactionToken}

  }

  private async sendToEmail(email:string,verifiactionToken:string) {
    const domain = process.env.CLIENT_DOMAIN;
    const link = `${domain}/verify?token=${verifiactionToken}`;
    await this.mailService.sendVerificationToEmail(email,link);

  }
}
