/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable prettier/prettier */
import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, ParseIntPipe, Query } from '@nestjs/common';
import { PromotionService } from './promotion.service';
import { CreatePromotionDto } from './dto/create-promotion.dto';
import { UpdatePromotionDto } from './dto/update-promotion.dto';
import { JwtGuard } from 'src/user/jwt/jwt.guard';
import { User } from 'src/user/decorators/user';
import type { UserPayLoad } from 'utils/types';

@Controller('promotions')
export class PromotionController {
  constructor(private readonly promotionService: PromotionService) {}

  @Post()
  @UseGuards(JwtGuard)  
  public async create(@Body() createPromotionDto: CreatePromotionDto,@User() user:UserPayLoad) {
    const result = await this.promotionService.create(createPromotionDto,user.id);
    return result;
  }


  @Get()
  findAll(
    @Query('limit',ParseIntPipe) limit: number,
    @Query('offset',ParseIntPipe) offset: number
  ) {
    return this.promotionService.findAll(limit,offset);
  }



  @Patch(':id')
  update(@Param('id') id: string, @Body() updatePromotionDto: UpdatePromotionDto,@User() user:UserPayLoad) {
    return this.promotionService.update(id, updatePromotionDto,user.id);
  }

  @Delete(':id')
  remove(@Param('id') id: string,@User() user:UserPayLoad) {
    return this.promotionService.remove(id,user.id);
  }
}
