/* eslint-disable prettier/prettier */
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { HotelService } from './hotel.service';
import { CreateHotelDto } from './dto/create-hotel.dto';
import { UpdateHotelDto } from './dto/update-hotel.dto';
import { JwtGuard } from 'src/user/jwt/jwt.guard';
import { User } from 'src/user/decorators/user';
import * as types from 'utils/types';

@Controller('hotels')
export class HotelController {
  constructor(private readonly hotelService: HotelService) {}

  @Post()
  @UseGuards(JwtGuard)
  create(@Body() createHotelDto: CreateHotelDto, @User() user: types.UserPayLoad) {
    return this.hotelService.create(createHotelDto, user.id);
  }

  @Get()
  findAll() {
    return this.hotelService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.hotelService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtGuard)
  update(
    @Param('id') id: string,
    @Body() updateHotelDto: UpdateHotelDto,
    @User() user: types.UserPayLoad,
  ) {
    return this.hotelService.update(id, updateHotelDto, user.id);
  }

  @Delete(':id')
  @UseGuards(JwtGuard)
  remove(@Param('id') id: string, @User() user: types.UserPayLoad) {
    return this.hotelService.remove(id, user.id);
  }
}
