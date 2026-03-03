/* eslint-disable prettier/prettier */
import { BadRequestException, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { CreatePromotionDto } from './dto/create-promotion.dto';
import { UpdatePromotionDto } from './dto/update-promotion.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import * as crypto from 'crypto';
@Injectable()
export class PromotionService {
  constructor(private readonly prisma:PrismaService) {}
  public async create(createPromotionDto: CreatePromotionDto,userId:string) {
    const result = await this.prisma.$transaction(async (prisma) => {
    const {  description, discount, startDate, endDate,hotelId } = createPromotionDto;
    if (new Date(startDate) >= new Date(endDate)) {
      throw new Error('Start date must be before end date');
    }
    const user = await prisma.user.findUnique({where:{id:userId}});
    if(!user) {
      throw new Error('User not found');
    }
    const hotel = await prisma.hotel.findUnique({where:{id:hotelId}});
    if(!hotel) {
      throw new Error('Hotel not found');
    }
    if(hotel.managerId !== userId) {
      throw new ForbiddenException('You can only create promotions for your own hotel');
    }
    const code = crypto.randomBytes(6).toString('hex').toUpperCase();
    const promotion = await prisma.promotion.create({
      data:{
        description,  
        discount,
        startDate,
        endDate,  
        hotelId,
        code
      }
    });
    return promotion;   
    });

  
    return result;


  }

  findAll(limit:number, offset:number) {
    const skip = (offset - 1) * limit;
    return this.prisma.promotion.findMany({
      take:limit,
      skip,
      include:{
        hotel:true
      }
    });

  }

  async update(id: string, updatePromotionDto: UpdatePromotionDto,userId:string) {
    const result = await  this.prisma.$transaction(async (prisma) => {
      const user = await prisma.user.findUnique({where:{id:userId}});
      if(!user) {
        throw new UnauthorizedException('User not found');
      }
      const existingPromotion = await prisma.promotion.findUnique({where:{id},select:{hotel:{select:{managerId:true}}}});
      if(!existingPromotion) {
        throw new BadRequestException('Promotion not found');
      }
      if(existingPromotion.hotel.managerId !== userId) {
        throw new ForbiddenException('You can only update promotions for your own hotel');
      }
      const { description, discount, startDate, endDate } = updatePromotionDto; 
      const updatedPromotion = await prisma.promotion.update({
        where:{id},
        data:{
          description,
          discount,
          startDate,
          endDate
        }
      });
      return updatedPromotion;

    })

    return result;


  }

  public async remove(id: string,userId:string) {
    const result = await this.prisma.$transaction(async (prisma) => {
      const user = await prisma.user.findUnique({where:{id:userId}});
      if(!user) {
        throw new UnauthorizedException('User not found');
      }
      const existingPromotion = await prisma.promotion.findUnique({where:{id},select:{hotel:{select:{managerId:true}}}});
      if(!existingPromotion) {
        throw new BadRequestException('Promotion not found');
      }
      if(existingPromotion.hotel.managerId !== userId) {
        throw new ForbiddenException('You can only remove promotions for your own hotel');
      }
      await prisma.promotion.delete({where:{id}});
      return { message: 'Promotion removed successfully' };

    })
    return result; 
  }
}
