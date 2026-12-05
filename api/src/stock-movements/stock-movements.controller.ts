import { Body, Controller, Get, Post } from '@nestjs/common';
import { StockMovementsService } from './stock-movements.service.js';
import { RestockDto } from './dto/restock.dto.js';

@Controller('stock-movements')
export class StockMovementsController {
  constructor(private readonly service: StockMovementsService) {}

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Post('restock')
  restock(@Body() dto: RestockDto) {
    return this.service.restock(dto);
  }
}
