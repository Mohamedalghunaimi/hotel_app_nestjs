/* eslint-disable prettier/prettier */
import { Controller, Get, Post, Body, Patch, Param,  UseGuards, Query, ParseUUIDPipe,  Put } from '@nestjs/common';
import { RoomService } from './room.service';
import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto';
import { User } from 'src/user/decorators/user';
import * as types from 'utils/types';
import { JwtGuard } from 'src/user/jwt/jwt.guard';

@Controller('rooms')
export class RoomController {
  constructor(private readonly roomService: RoomService) {}

  @Post()
  @UseGuards(JwtGuard)
  create(
    @Body() createRoomDto: CreateRoomDto,
    @User() user: types.UserPayLoad,
    @Query('hotel',ParseUUIDPipe) hotelId:string  
  ) {
    return this.roomService.create(createRoomDto, user.id, hotelId);
  }

  @Get()
  findAll(
    @Query('hotel',ParseUUIDPipe) hotelId:string
  ) {
    return this.roomService.findAll(hotelId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.roomService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtGuard)
  update(
    @Param('id') id: string,
    @Body() updateRoomDto: UpdateRoomDto,
    @User() user: types.UserPayLoad
  ) {
    return this.roomService.update(id, updateRoomDto, user.id);
  }

  @Put(':id')
  @UseGuards(JwtGuard)
  changeAvailability(
    @Param('id') id: string,
    @User() user: types.UserPayLoad
  ) {
    return this.roomService.changeAvailability(id,user.id);
  }
}
