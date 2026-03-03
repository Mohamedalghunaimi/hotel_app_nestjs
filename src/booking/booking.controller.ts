/* eslint-disable @typescript-eslint/no-unnecessary-type-assertion */
/* eslint-disable @typescript-eslint/require-await */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable prettier/prettier */
import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards} from '@nestjs/common';
import { BookingService } from './booking.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';
import { JwtGuard } from 'src/user/jwt/jwt.guard';
import type { UserPayLoad } from 'utils/types';
import { User } from 'src/user/decorators/user';

@Controller('booking')
export class BookingController {
  constructor(private readonly bookingService: BookingService) {}

  @Post()
  @UseGuards(JwtGuard)  

  create(
    @Body() createBookingDto: CreateBookingDto,
    @User() user: UserPayLoad
  ) {
    return this.bookingService.create(createBookingDto,user.id);
  }

  @Get(":hotelId")
  findAll(@Param('hotelId') hotelId: string, @User() user: UserPayLoad) {
    return this.bookingService.findAll(user.id,hotelId);
  }



  @Patch(':id')
  @UseGuards(JwtGuard)  
  update(@Param('id') id: string, 
  @Body() updateBookingDto: UpdateBookingDto, 
  @User() user: UserPayLoad
) {
    return this.bookingService.update(id, updateBookingDto,user.id);
  }

  @Delete(':id')
  @UseGuards(JwtGuard)  
  remove(@Param('id') id: string, @User() user: UserPayLoad) {
    return this.bookingService.remove(id,user.id);
  }
}
