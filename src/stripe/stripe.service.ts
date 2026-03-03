/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable prettier/prettier */
import {  Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Payment } from '@prisma/client';

import Stripe from 'stripe';
type CreateCheckOutSessionParams = {
    payment:Payment,
    hotelName:string,

}
type CreateCheckOutSessionOptions = {successUrl: string, cancelUrl: string}
@Injectable()
export class StripeService {
    private stripe: Stripe;
    constructor(private readonly jwt:JwtService)  {
        this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
            apiVersion: '2026-02-25.clover',
        });
    }   
    public async createCheckOutSession(
        {payment, hotelName}: CreateCheckOutSessionParams, 
        {successUrl, cancelUrl}: CreateCheckOutSessionOptions)
        : Promise<string| null> {



        const session = await this.stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: [
                {
                    price_data: {
                        currency: 'usd',
                        product_data: {
                            name: `Booking for ${hotelName}`,
                        },
                        unit_amount: Math.round(payment.amount * 100),
                    },
                    quantity: 1,        
                },
            ],
            mode: 'payment',        
            success_url: successUrl + `&session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: cancelUrl + `&session_id={CHECKOUT_SESSION_ID}`,
            metadata: {
                paymentId: payment.id,

            }
        });
        
        
        return session.url; 
    }
    public async captureSession(sessionId:string) {
        const session = await this.stripe.checkout.sessions.retrieve(sessionId)

        return session
    }
}
