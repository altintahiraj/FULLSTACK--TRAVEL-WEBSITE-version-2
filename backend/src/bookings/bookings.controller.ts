import { Body, Controller, Delete, Get, Param, Patch, Post, Request, UseGuards } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { CreateBookingDto, CreatePaymentIntentDto } from './dto/booking.dto';
import { AdminGuard, JwtAuthGuard } from '../auth/guards/jwt.guard';

@Controller('bookings')
@UseGuards(JwtAuthGuard)
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post('create')
  create(@Body() dto: CreateBookingDto, @Request() req) {
    return this.bookingsService.create(dto, req.user.id);
  }

  @Post('create-payment-intent')
  createPaymentIntent(@Body() dto: CreatePaymentIntentDto, @Request() req) {
    return this.bookingsService.createPaymentIntent(dto, req.user.id);
  }

  @Post('confirm-payment')
  confirmPayment(@Body() body: { paymentIntentId: string }, @Request() req) {
    return this.bookingsService.confirmPayment(body.paymentIntentId, req.user.id);
  }

  @Get('my')
  getMyBookings(@Request() req) {
    return this.bookingsService.findMyBookings(req.user.id);
  }

  @Get('all')
  @UseGuards(AdminGuard)
  findAll() {
    return this.bookingsService.findAll();
  }

  @Get('stats')
  @UseGuards(AdminGuard)
  getStats() {
    return this.bookingsService.getStats();
  }

  @Patch(':id/status')
  @UseGuards(AdminGuard)
  updateStatus(@Param('id') id: string, @Body() body: { status: string }) {
    return this.bookingsService.updateStatus(Number(id), body.status);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req) {
    return this.bookingsService.remove(Number(id), req.user);
  }
}
