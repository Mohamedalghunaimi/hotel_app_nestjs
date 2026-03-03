/* eslint-disable prettier/prettier */
import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { RoomAmenityService } from './room-amenity.service';
import { CreateRoomAmenityDto } from './dto/create-room-amenity.dto';
import { UpdateRoomAmenityDto } from './dto/update-room-amenity.dto';
import { User } from 'src/user/decorators/user';
import { JwtGuard } from 'src/user/jwt/jwt.guard';
import * as types from 'utils/types';
@Controller('hotel-amenity')
export class HotelAmenityController {
  constructor(private readonly roomAmenityService: RoomAmenityService) {}

  @Post(':roomId')
  @UseGuards(JwtGuard)
  public async create(
    @Param('roomId') roomId: string, 
    @Body() createRoomAmenityDto: CreateRoomAmenityDto
  , @User() user: types.UserPayLoad
  ) {
    const newRoomAmenity = await this.roomAmenityService.create(createRoomAmenityDto, roomId,user.id);
    return newRoomAmenity;


  }

  @Get()
  findAll() {
    return this.roomAmenityService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.roomAmenityService.findOne(id);

  }

  @Patch(':id')
  @UseGuards(JwtGuard)
  update(
    @Param('id') id: string,
    @Body() updateRoomAmenityDto: UpdateRoomAmenityDto,
    @User() user: types.UserPayLoad
  ) {
    return this.roomAmenityService.update(id, updateRoomAmenityDto, user.id);
    }

  @Delete(':id')
  @UseGuards(JwtGuard)
  remove(
    @Param('id') id: string,
    @User() user: types.UserPayLoad
  ) {
    return this.roomAmenityService.remove(id,user.id);
  }
}
