/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable prettier/prettier */
import { MailerService } from '@nestjs-modules/mailer';
import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { Booking } from '@prisma/client';

@Injectable()
export class MailService {
    constructor(private readonly mail:MailerService){}

    public async sendVerificationToEmail(email:string,link:string) {
        try {
        await this.mail.sendMail({
            to:email,
            subject:"verify email",
            html:`
            <div>
            <h1>verify your email </h1>
            <p>please click to the clink</p>
            <a href="${link}">
            verify
            </a>
            </div>
            `
        })

        } catch (error) {
            console.error(error)
            throw new InternalServerErrorException()

        }

    }
    public async sendEmailToSureBooking(email:string,booking:Booking) {
        try {   
        await this.mail.sendMail({
            to:email,
            subject:"Booking confirmation",
            html:`
            <div>
            <h1>Booking confirmation </h1>
            <p>Your booking from ${booking.startDate.toDateString()} to ${booking.endDate.toDateString()} has been confirmed.</p>
            </div>
            `
        })      


        } catch (error:any) {
            console.error(error)
            const message = error?.message || "Failed to send email"
            throw new InternalServerErrorException(message)

        }

    }

    public async sendEmailToCompletePayment(email:string,booking:Booking) {
        try {   
        await this.mail.sendMail({
            to:email,
            subject:"Payment confirmation",
            html:`
            <div>
            <h1>Payment confirmation </h1>
            <p>Your payment for booking from ${booking.startDate.toDateString()} to ${booking.endDate.toDateString()} has been completed.</p>
            </div>
            `
        })  
        } catch (error:any) {
            console.error(error)
            const message = error?.message || "Failed to send email"
            throw new InternalServerErrorException(message)
        }   
    }

    public async sendEmailToCancelPayment(email:string,booking:Booking) {
        try {   
        await this.mail.sendMail({
            to:email,
            subject:"Payment cancellation",
            html:`
            <div>
            <h1>Payment cancellation </h1>
            <p>Your payment for booking from ${booking.startDate.toDateString()} to ${booking.endDate.toDateString()} has been cancelled.</p>
            </div>
            `
        })  
        } catch (error:any) {
            console.error(error)
            const message = error?.message || "Failed to send email"
            throw new InternalServerErrorException(message)
        }   
    }
}