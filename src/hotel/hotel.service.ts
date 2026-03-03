/* eslint-disable prettier/prettier */
import { BadRequestException, ForbiddenException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { CreateHotelDto } from './dto/create-hotel.dto';
import { UpdateHotelDto } from './dto/update-hotel.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class HotelService {
  constructor(private readonly prisma:PrismaService) {}
  public async create(createHotelDto: CreateHotelDto,userId:string) {
    const user = await this.prisma.user.findUnique({
      where:{id:userId}
    })
    if(!user){
      throw new UnauthorizedException("User not found")
    }
    if(user && user.role !== 'MANAGER'){
      throw new UnauthorizedException("User is not an manager")
    } 
    const newHotel = await this.prisma.hotel.create({
      data:{
        name:createHotelDto.name, 
        address:createHotelDto.address,
        city:createHotelDto.city,
        country:createHotelDto.country,
        starRating:createHotelDto.starRating,
        description:createHotelDto.description,
        managerId:userId
      }
    })
    return newHotel;
  }

  public async findAll() {
    const hotels = await this.prisma.hotel.findMany(
      {
        include:{
          manager:{
            select:{
              id:true,
              name:true,
            }
          }
        }
      }
    );
    return hotels;

  }

  public async findOne(id: string) {
    const hotel = await this.prisma.hotel.findUnique({
      where:{id},
      include:{
        manager:{
          select:{
            id:true,
            name:true,
          }
        },
        reviews:true,
        hotelAmenities:true
      }
    });
    if(!hotel){
      throw new NotFoundException("Hotel not found")
    }
    return hotel; 
  }

  public async update(id: string, updateHotelDto: UpdateHotelDto,userId:string) {

    const user = await this.prisma.user.findUnique({
      where:{id:userId}
    })
    if(!user){
      throw new UnauthorizedException("User not found")
    }
    const hotel = await this.prisma.hotel.findUnique({
      where:{id}
    })
    if(!hotel){
      throw new BadRequestException("Hotel not found")
    }
    if(hotel.managerId !== userId){
      throw new ForbiddenException("User is not authorized to remove this hotel")
    }
    const updatedHotel = await this.prisma.hotel.update({
      where:{id},
      data:updateHotelDto
    })
    return updatedHotel;
  }

  public async remove(id: string,userId:string) {
    const user = await this.prisma.user.findUnique({
      where:{id:userId}
    })
    if(!user){
      throw new UnauthorizedException("User not found")
    }

    const hotel = await this.prisma.hotel.findUnique({
      where:{id}
    })
    if(!hotel){
      throw new BadRequestException("Hotel not found")
    }
    if(hotel.managerId !== userId){
      throw new ForbiddenException("User is not authorized to remove this hotel")
    }
    await this.prisma.hotel.delete({
      where:{id}
    });
    return {message:"Hotel deleted successfully"};
  }
}
