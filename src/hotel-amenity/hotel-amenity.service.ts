/* eslint-disable prettier/prettier */
import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateHotelAmenityDto } from './dto/create-hotel-amenity.dto';
import { UpdateHotelAmenityDto } from './dto/update-hotel-amenity.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class HotelAmenityService {

  constructor(private readonly prisma:PrismaService) {} 
  public async create(createHotelAmenityDto: CreateHotelAmenityDto,hotelId:string,userId:string) {

    const { name, description } = createHotelAmenityDto;
    const existingHotel = await this.prisma.hotel.findUnique({
      where: { id: hotelId },
    }); 
    if (!existingHotel) {
      throw new BadRequestException('Hotel not found');
    }
    if (existingHotel.managerId !== userId) {
      throw new BadRequestException('You are not authorized to add an amenity to this hotel');
    }
    const hotelAmenity = await this.prisma.hotelAmenity.create({
      data: {
        name,
        description,
        hotelId
      },
    });
    return hotelAmenity;
    
  }

  findAll() {
    return this.prisma.hotelAmenity.findMany();
  }

  findOne(id: string) {
    return this.prisma.hotelAmenity.findUnique({
      where: { id },
    }); 
  }

  public async update(id: string, updateHotelAmenityDto: UpdateHotelAmenityDto,userId:string) {
    const existingHotelAmenity = await this.prisma.hotelAmenity.findUnique({
      where: { id },
      select: {
        hotel: {
          select: { 
            managerId: true 
          },
        },      
      },  
    }); 
    if (!existingHotelAmenity) {
      throw new BadRequestException('Hotel Amenity not found');
    }
        if (existingHotelAmenity.hotel.managerId !== userId) {
          throw new BadRequestException('You are not authorized to update this hotel amenity');
        }


    const updatedHotelAmenity = await this.prisma.hotelAmenity.update({
      where: { id },
      data: updateHotelAmenityDto,
    });
    return updatedHotelAmenity;
  }

  public async remove(id: string,userId:string) {
    const existingHotelAmenity = await this.prisma.hotelAmenity.findUnique({
      where: { id },
      select: {
        hotel: {
          select: {
            managerId: true
          },    
        },
      },
    }); 
    if (!existingHotelAmenity) {
      throw new BadRequestException('Hotel Amenity not found');
    }
    if (existingHotelAmenity.hotel.managerId !== userId) {
      throw new BadRequestException('You are not authorized to delete this hotel amenity');
    }


    await this.prisma.hotelAmenity.delete({
      where: { id },
    });
    return { message: 'Hotel Amenity deleted successfully' };
  }
}
