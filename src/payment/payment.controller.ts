/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unnecessary-type-assertion */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Body, Controller, Post,  UseGuards } from '@nestjs/common';
import Stripe from 'stripe';
import { JwtGuard } from 'src/user/jwt/jwt.guard';
import { CreatePaymentDto } from './dto/create-payment.dto';
import * as types from 'utils/types';
import { User } from 'src/user/decorators/user';
import { PaymentService } from './payment.service';

@Controller('payment')
export class PaymentController {
  private stripe: Stripe;

  constructor(private readonly paymentService: PaymentService) {
    this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
      apiVersion: '2026-02-25.clover',
    });
  }

  @Post('pay-stripe')
  @UseGuards(JwtGuard)
  public async payWithStripe(
    @Body() body:CreatePaymentDto,
    @User() user:types.UserPayLoad  
  ) {
    const userId = user.id;
    const result = await this.paymentService.payWithStripe(body,userId); 
    return result;  
    
  }
  @Post('complete-payment')
  @UseGuards(JwtGuard)
  public async completePayment(
    @Body() {paymentId,sessionId}:{paymentId:string,sessionId:string},
  ) { 
    const result = await this.paymentService.completedPayment(paymentId,sessionId);
    return result;

  }

  @Post('cancel-payment')
  @UseGuards(JwtGuard)
  public async cancelPayment(
    @Body() {paymentId,sessionId}:{paymentId:string,sessionId:string},
  ) { 
    const result = await this.paymentService.paymentCanceled(paymentId,sessionId);
    return result;

  }
}
