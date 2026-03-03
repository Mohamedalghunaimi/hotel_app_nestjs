/* eslint-disable prettier/prettier */
import { BadRequestException, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { MailService } from 'src/mail/mail.service';

@Injectable()
export class BookingService {
  constructor(
    private readonly prisma:PrismaService,
    private readonly mailService:MailService
  ){}
  async create(createBookingDto: CreateBookingDto,userId:string ) {

    const {startDate,endDate,hotelId,roomId} = createBookingDto;
    if(endDate < startDate){
      throw new BadRequestException("End date cannot be before start date")
    }

    const result = await this.prisma.$transaction(async (px) => {


    const user = await px.user.findUnique({
      where:{id:userId},
      select:{id:true}
    })
    if(!user){
      throw new UnauthorizedException("User not found")
    }

    const room = await px.room.findUnique({
      where:{id:roomId,hotelId:hotelId},
      select:{id:true,isAvailable:true,price:true}
    })
    if(!room){
      throw new BadRequestException("Room not found")
    }
    if(!room.isAvailable){
      throw new BadRequestException("Room is not available")
    } 

    const booking = await px.booking.findFirst({
      where:{
        roomId:roomId,
        OR:[
          {
            startDate:{lte:endDate},  
            endDate:{gte:startDate}
          }
        ]
      }
    })
    if(booking){
      throw new BadRequestException("Room is already booked")
    }


    const totalPrice = (Math.abs(startDate.getTime() - endDate.getTime()) / (1000 * 60 * 60 * 24)) * Number(room.price);
    const newBooking = await px.booking.create({
      data:{
        startDate,  
        endDate,
        userId,
        roomId,
        hotelId,
        totalPrice,
      },
      include:{
        user:{select:{email:true}},
      }
    })
    await this.mailService.sendEmailToSureBooking(newBooking.user.email,newBooking)


    await px.room.update({
    where: { id: roomId },
    data: { isAvailable: false }
    });


    return {message:"Booking created successfully"} 

    })

    return result;  
  }

  async findAll(userId:string,hotelId:string) {
    const user = await this.prisma.user.findUnique({
      where:{id:userId},
      select:{id:true}
    })
    if(!user){
      throw new UnauthorizedException("User not found")
    }
    const hotel = await this.prisma.hotel.findUnique({
      where:{id:hotelId},
      select:{id:true,managerId:true}
    })
    if(!hotel){
      throw new BadRequestException("Hotel not found")
    }
    if(hotel.managerId !== userId){
      throw new ForbiddenException("You are not authorized to view bookings for this hotel")
    }
    const bookings = await this.prisma.booking.findMany({
      where:{hotelId},
      include:{ 
        room:{
        select:
        {id:true,number:true,price:true,capacity:true,type:true}},
        user:{select:{id:true,name:true,email:true}}
      }
    })
    return bookings;  


  }

  

  public async update(id: string, updateBookingDto: UpdateBookingDto,userId:string) {
    const result = await this.prisma.$transaction(async (px) => {
    const user = await px.user.findUnique({
      where:{id:userId},
      select:{id:true}
    })  
    if(!user){
      throw new UnauthorizedException("User not found")
    }
    const booking = await px.booking.findUnique({
      where:{id},
      select:{id:true,startDate:true,userId:true,room:{select:{id:true,price:true}},hotel:{select:{managerId:true}}}
    })
    if(!booking){
      throw new BadRequestException("Booking not found")
    }
    if(booking.userId !== userId && booking.hotel.managerId !== userId){
      throw new ForbiddenException("You are not authorized to update this booking")
    }
    const {endDate} = updateBookingDto; 
    const existingBooking = await px.booking.findFirst({
      where:{
        roomId:booking.room.id,
        OR:[ {
          startDate:{lte:endDate}, 
          endDate:{gte:booking.startDate}, 
        }],
        NOT:{id}
      }  
    })
    if(existingBooking){
      throw new BadRequestException("Room is already booked for the selected dates")
    }
    if(endDate && endDate < booking.startDate){
      throw new BadRequestException("End date cannot be before start date")
    }

    const updatedBooking = await px.booking.update({
      where:{id},
      data:{
        endDate,
        totalPrice:(Math.abs(booking.startDate.getTime() - endDate!.getTime()) / (1000 * 60 * 60 * 24)) * Number(booking.room.price)
      },
      include:{
        user:{select:{email:true}}
      }
    })
    await this.mailService.sendEmailToSureBooking(updatedBooking.user.email,updatedBooking)

    return updatedBooking;
  })
  return result;
  }

  async remove(id: string,userId:string) {
    const result = await this.prisma.$transaction(async (px) => {
    const user = await px.user.findUnique({
      where:{id:userId},
      select:{id:true}
    })
    if(!user){
      throw new UnauthorizedException("User not found")
    }
    const booking = await px.booking.findFirst({
      where:{id,userId},
      select:{id:true,userId:true,room:{select:{id:true,price:true}},hotel:{select:{managerId:true}}}
    })
    if(!booking){
      throw new BadRequestException("Booking not found")
    }
    if(booking.userId !== userId && booking.hotel.managerId !== userId){
      throw new ForbiddenException("You are not authorized to remove this booking")
    }
    await px.booking.delete({
      where:{id}
    })
    await px.room.update({
      where: { id: booking.room.id },
      data: { isAvailable: true }
    });
    return {message:"Booking removed successfully"}
    })
    return result;
  }
}
