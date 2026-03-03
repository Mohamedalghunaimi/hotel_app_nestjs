/* eslint-disable prettier/prettier */
import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { HotelAmenityService } from './hotel-amenity.service';
import { CreateHotelAmenityDto } from './dto/create-hotel-amenity.dto';
import { UpdateHotelAmenityDto } from './dto/update-hotel-amenity.dto';
import { JwtGuard } from 'src/user/jwt/jwt.guard';
import * as types from 'utils/types';
import { User } from 'src/user/decorators/user';

@Controller('hotel-amenity')
export class HotelAmenityController {
  constructor(private readonly hotelAmenityService: HotelAmenityService) {}

  @Post(':hotelId')
  @UseGuards(JwtGuard)
  public async create(
    @Param('hotelId') hotelId: string, 
    @Body() createHotelAmenityDto: CreateHotelAmenityDto,
    @User() user: types.UserPayLoad   
  ) {
    const newHotelAmenity = await this.hotelAmenityService.create(createHotelAmenityDto, hotelId,user.id);
    return newHotelAmenity;
  }

  @Get()
  findAll() {
    return this.hotelAmenityService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.hotelAmenityService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtGuard)
  update(
    @Param('id') id: string,
    @Body() updateHotelAmenityDto: UpdateHotelAmenityDto,
    @User() user: types.UserPayLoad
  ) {
    return this.hotelAmenityService.update(id, updateHotelAmenityDto, user.id);
  }

  @Delete(':id')
  @UseGuards(JwtGuard)
  remove(
    @Param('id') id: string,
    @User() user: types.UserPayLoad
  ) {
    return this.hotelAmenityService.remove(id, user.id);
  }
}
