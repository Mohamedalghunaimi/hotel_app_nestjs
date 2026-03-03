/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable prettier/prettier */
import { BadRequestException, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class RoomService {
  constructor(private readonly prisma: PrismaService) {}
  async create(
    createRoomDto: CreateRoomDto,
    userId:string,
    hotelId:string
  ) {
    const user = await this.prisma.user.findUnique({
      where:{id:userId}
    })
    if(!user){
      throw new UnauthorizedException("User not found")
    }
    const hotel = await this.prisma.hotel.findUnique({
      where:{id:hotelId}
    })  
    if(!hotel){
      throw new BadRequestException("Hotel not found")
    }
    if(hotel.managerId !== userId){
      throw new ForbiddenException("User is not the manager of this hotel")
    }
    const newRoom = await this.prisma.room.create({
      data:{
        type:createRoomDto.type,    
        hotelId:hotelId,
        price:createRoomDto.price,
        capacity:createRoomDto.capacity,    
      }
    })
    return newRoom; 
  }

  async findAll(hotelId:string) {
    const rooms = await this.prisma.room.findMany({
      where:{hotelId:hotelId},
      
    })
    return rooms;
  }

  async findOne(id: string) {
    const room = await this.prisma.room.findUnique({
      where:{id},
      include:{
        hotel:{
          select:{  
            id:true,
            name:true,
          }
        },
        roomAmenities:true
      } 
    })
    return room;
  }

  async update(id: string, updateRoomDto: UpdateRoomDto,userId:string) {
    const user = await this.prisma.user.findUnique({
      where:{id:userId},
      select:{id:true}
    })
    if(!user){
      throw new UnauthorizedException("User not found")
    }
    const room = await this.prisma.room.findUnique({
      where:{id},
      select:{
        id:true,
        hotel:{
          select:{
            id:true,
            managerId:true
          }
        }
      }
    })
    if(!room){
      throw new BadRequestException("Room not found")
    }
    if(room.hotel.managerId !== userId){
      throw new ForbiddenException("User is not the manager of this hotel")
    }
    const updatedRoom = await this.prisma.room.update({
      where:{id},
      data:updateRoomDto
    })
    return updatedRoom;


  }

  async changeAvailability(id: string,userId:string) {
    const user = await this.prisma.user.findUnique({
      where:{id:userId},
      select:{id:true}
    })
    if(!user){
      throw new UnauthorizedException("User not found")
    }
    const room = await this.prisma.room.findUnique({
      where:{id},
      select:{    
        id:true,
        hotel:{
          select:{  
            id:true,
            managerId:true
          }   
        }
      }
    });
    if(!room){
      throw new BadRequestException("Room not found")
    }
    if(room.hotel.managerId !== userId){
      throw new ForbiddenException("User is not the manager of this hotel")
    }
    await this.prisma.room.update({
      where:{id},
      data:{isAvailable:false}
    })  
    return {message:"Room is now unavailable"}; 
  }
}
