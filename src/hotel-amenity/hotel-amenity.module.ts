import { Module } from '@nestjs/common';
import { HotelAmenityService } from './hotel-amenity.service';
import { HotelAmenityController } from './hotel-amenity.controller';

@Module({
  controllers: [HotelAmenityController],
  providers: [HotelAmenityService],
})
export class HotelAmenityModule {}
