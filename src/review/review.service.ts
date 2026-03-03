/* eslint-disable prettier/prettier */
import { BadRequestException, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class ReviewService {
  constructor(private readonly prisma:PrismaService) {}
  public async create(createReviewDto: CreateReviewDto,userId:string) {
    const { rating, comment, hotelId } = createReviewDto;
    const user = await this.prisma.user.findUnique({where:{id:userId}});
    if(!user) {
      throw new UnauthorizedException('User not found');
    };
    const hotel = await this.prisma.hotel.findUnique({where:{id:hotelId}});
    if(!hotel) {
      throw new BadRequestException('Hotel not found');
    }
    const review = await this.prisma.review.create({
      data:{
        rating, 
        comment,
        hotelId,
        userId
      }
    });
    return review;  
  }

  findAll(limit:number, offset:number,hotelId:string) {
    const skip = (offset - 1) * limit;
    const reviews = this.prisma.review.findMany({
      skip,
      take: limit,
      where: {
        hotelId
      }
    });
    return reviews;

  }



  async update(id: string, updateReviewDto: UpdateReviewDto,userId:string) {
    const user = await this.prisma.user.findUnique({where:{id:userId}});
    if(!user) {
      throw new UnauthorizedException('User not found');
    };
    const existingReview = await this.prisma.review.findUnique({where:{id}});
    if(!existingReview) {
      throw new BadRequestException('Review not found');
    }
    if(existingReview.userId !== userId) {
      throw new ForbiddenException('You can only update your own reviews');
    }
    const { rating, comment } = updateReviewDto;
    const review = await this.prisma.review.update({
      where:{id},
      data:{rating,comment}
    });
    return review;
  }

  async remove(id: string,userId:string) {
    const user = await this.prisma.user.findUnique({where:{id:userId}});
    if(!user) {
      throw new UnauthorizedException('User not found');
    };
    const existingReview = await this.prisma.review.findUnique({where:{id}});
    if(!existingReview) {
      throw new BadRequestException('Review not found');
    }
    if(existingReview.userId !== userId) {
      throw new ForbiddenException('You can only delete your own reviews');
    }
    await this.prisma.review.delete({where:{id}});
    return { message: 'Review deleted successfully' };
  }
}
