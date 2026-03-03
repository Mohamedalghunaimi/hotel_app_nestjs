/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UserModule } from './user/user.module';
import { PrismaModule } from './prisma/prisma.module';
import { MailModule } from './mail/mail.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { HotelModule } from './hotel/hotel.module';
import { RoomModule } from './room/room.module';
import { BookingModule } from './booking/booking.module';
import { ReviewModule } from './review/review.module';
import { PromotionModule } from './promotion/promotion.module';
import { PaymentModule } from './payment/payment.module';
import { StripeModule } from './stripe/stripe.module';
import { HotelAmenityModule } from './hotel-amenity/hotel-amenity.module';
import { RoomAmenityModule } from './room-amenity/room-amenity.module';

@Module({
  imports: [
    UserModule, 
    PrismaModule,
    MailModule,
    ConfigModule.forRoot({
      isGlobal:true,
      envFilePath:".env"
    }),
    JwtModule.registerAsync({
      inject:[ConfigService],
      global:true,
      useFactory:(config:ConfigService) => {
        return {
          secret:config.get<string>("JWT_SECRET"),

        }
      }
    }),
    HotelModule,
    RoomModule,
    BookingModule,
    ReviewModule,
    PromotionModule,
    PaymentModule,
    StripeModule,
    HotelAmenityModule,
    RoomAmenityModule
    ],
  controllers: [AppController],
  providers: [AppService],
  
})
export class AppModule {}
