/* eslint-disable prettier/prettier */
import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query, ParseIntPipe } from '@nestjs/common';
import { ReviewService } from './review.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { JwtGuard } from 'src/user/jwt/jwt.guard';
import { User } from 'src/user/decorators/user';
import * as types from 'utils/types';

@Controller('review')
export class ReviewController {
  constructor(private readonly reviewService: ReviewService) {}

  @Post()
  @UseGuards(JwtGuard)  
  public async create(@Body() createReviewDto: CreateReviewDto ,@User() user:types.UserPayLoad) {
    const result = await this.reviewService.create(createReviewDto,user.id);
    return result;
  }

  @Get(":hotelId")
  public async findAll(
    @Query('limit',ParseIntPipe) limit: number,
    @Query('offset',ParseIntPipe) offset: number,
    @Param('hotelId') hotelId: string
  ) {
    const reviews = await this.reviewService.findAll(limit,offset,hotelId);
    return reviews;
  }



  @Patch(':id')
  @UseGuards(JwtGuard)  
  public async update(
    @Param('id') id: string, 
    @Body() updateReviewDto: UpdateReviewDto,
    @User() user:types.UserPayLoad
  ) {
    const result = await this.reviewService.update(id, updateReviewDto,user.id);
    return result;
  }

  @Delete(':id')
  @UseGuards(JwtGuard)  
  public async remove(@Param('id') id: string,@User() user:types.UserPayLoad) {
    const result = await this.reviewService.remove(id,user.id);
    return result;
  }
}
