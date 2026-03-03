/* eslint-disable prettier/prettier */
import { BadRequestException, ForbiddenException, Injectable } from '@nestjs/common';
import { CreateRoomAmenityDto } from './dto/create-room-amenity.dto';
import { UpdateRoomAmenityDto } from './dto/update-room-amenity.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class RoomAmenityService {
  constructor(private readonly prisma :PrismaService) {}
  async create(createRoomAmenityDto: CreateRoomAmenityDto, roomId:string,userId:string) {
    const { name, description } = createRoomAmenityDto;
    const room = await this.prisma.room.findUnique({  
      where: { id: roomId },
      select: {
        hotel: {
          select: {

            managerId: true
          },
        },
      },
    });   
    if (!room) {
      throw new BadRequestException('Room not found');
    }
    if (room.hotel.managerId !== userId) {
      throw new ForbiddenException('You are not authorized to add an amenity to this room');
    }
    const roomAmenity = await this.prisma.roomAmenity.create({
      data: {
        name,
        description,
        roomId
      },
    });
    return roomAmenity; 

  }

  findAll() {
    return this.prisma.roomAmenity.findMany();
  }

  findOne(id: string) {
    return this.prisma.roomAmenity.findUnique({ where: { id } });
  }

  async update(id: string, updateRoomAmenityDto: UpdateRoomAmenityDto,userId:string) {
    const roomAmenity = await this.prisma.roomAmenity.findUnique({ where: { id } });
    if (!roomAmenity) {
      throw new BadRequestException('Room amenity not found');
    }
    const room = await this.prisma.room.findUnique({  
      where: { id: roomAmenity.roomId },
      select: {
        hotel: {
          select: {
            managerId: true
          },
        },
      },
    });   
    if (!room) {
      throw new BadRequestException('Room not found');
    }
    if (room.hotel.managerId !== userId) {
      throw new ForbiddenException('You are not authorized to update this room amenity');
    }
    return this.prisma.roomAmenity.update({
      where: { id },
      data: updateRoomAmenityDto,
    });
  }

  async remove(id: string,userId:string) {
    const roomAmenity = await this.prisma.roomAmenity.findUnique({ where: { id } });
    if (!roomAmenity) {
      throw new BadRequestException('Room amenity not found');
    }
    const room = await this.prisma.room.findUnique({  
      where: { id: roomAmenity.roomId },
      select: {
        hotel: {
          select: {
            managerId: true
          },
        },
      },
    });   
    if (!room) {
      throw new BadRequestException('Room not found');
    }
    if (room.hotel.managerId !== userId) {
      throw new ForbiddenException('You are not authorized to update this room amenity');
    }
    await this.prisma.roomAmenity.delete({
      where: { id }
    });
    return { message: 'Room amenity deleted successfully' };
  }   
}
