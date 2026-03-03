/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable prettier/prettier */
import { BadRequestException, ForbiddenException, Injectable } from '@nestjs/common';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { StripeService } from 'src/stripe/stripe.service';
import { MailService } from 'src/mail/mail.service';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class PaymentService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly stripeService:StripeService,
    private readonly mailService:MailService ,
    private readonly jwt:JwtService 
  ) {}
  
  public async create(createPaymentDto: CreatePaymentDto,userId:string) {
    const {  method,  bookingId } = createPaymentDto;
    const result =  await this.prisma.$transaction(async (prisma) => {

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { payment: true },
    }); 
    if (!booking) {
      throw new BadRequestException('Booking not found');
    }
    if(booking.userId !== userId){
      throw new ForbiddenException('You are not allowed to make payment for this booking');
    }
    const totalPaied = booking.payment
    .filter(payment => payment.status === "COMPLETED")
    .reduce((total, payment) => total + payment.amount, 0);

    const remainigAmount = booking.totalPrice - totalPaied;

    if (remainigAmount <= 0) {
      throw new BadRequestException('Booking is already fully paid');
    }
    const payment = await prisma.payment.create({
      data: {
        amount:remainigAmount, 
        method,
        status: "PENDING",  
        bookingId,  
      },
      include: {
        booking: {
          include: {
            hotel: {
              select: {name: true }
            },
          }
        }    
      }
    });
    return payment; 
  });
  return result; 


  }

  

  public async payWithStripe(createPaymentDto: CreatePaymentDto ,userId:string) {
    const payment = await this.create(createPaymentDto,userId);
    const token = await this.jwt.signAsync({ paymentId: payment.id }, { expiresIn: '15m' });
    const domain = process.env.CLIENT_DOMAIN as string ;
    const successUrl = `${domain}/payment/success?token=${token}`;
    const cancelUrl = `${domain}/payment/cancel?token=${token}`;
    const url = await this.stripeService.createCheckOutSession({payment, hotelName: payment.booking.hotel.name}, {successUrl, cancelUrl});
    return {url};


  }  
  
  public async completedPayment(token:string,sessionId:string) {

    const session = await this.stripeService.captureSession(sessionId);
    if(session.payment_status !=='paid') {
        throw new BadRequestException('Payment not completed');
    }
    try {
    const decoded = await this.jwt.verifyAsync(token);
    const paymentId = decoded.paymentId;
    const payment = await this.prisma.payment.findUnique({
      where: { id: paymentId },
      include: {
        booking: {
          include: {  
            user: {
              select: { email: true }
            }
          }
        }
      }   
    });
    if (!payment) {
      throw new BadRequestException('Payment not found');
    }
    await this.prisma.payment.update({
      where: { id: paymentId }, 
      data: { status: 'COMPLETED' },
    });
    await this.mailService.sendEmailToCompletePayment(payment.booking.user.email,payment.booking);
    return { message: 'Payment completed successfully' };
    } catch (error) {
        console.error(error)
        throw new BadRequestException('Invalid token')
    }

  } 

  public async paymentCanceled(token:string,sessionId:string) {
    try {
    const decoded = await this.jwt.verifyAsync(token);
    const paymentId = decoded.paymentId;
    const payment = await this.prisma.payment.findUnique({
      where: { id: paymentId },
      include: {
        booking: {
          include: {  
            user: {
              select: { email: true }
            }
          }
        }
      }   
    }); 
    if (!payment) {
      throw new BadRequestException('Payment not found');
    }
    const session = await this.stripeService.captureSession(sessionId);
    if(session.payment_status ==='paid') {
        throw new BadRequestException('Payment already completed');
    }

    await this.prisma.payment.update({
      where: { id: paymentId }, 
      data: { status: 'FAILED'},
    });
    await this.mailService.sendEmailToCancelPayment(payment.booking.user.email,payment.booking);
    return {
        message: 'Payment canceled successfully',
    }
      
    } catch (error) {
        console.error(error)
        throw new BadRequestException('Failed to cancel payment')
      
    }

  }


}
