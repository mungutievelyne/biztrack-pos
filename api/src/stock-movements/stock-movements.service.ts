import { Injectable, NotFoundException } from '@nestjs/common';
import { StockMovementType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { RestockDto } from './dto/restock.dto.js';

@Injectable()
export class StockMovementsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.stockMovement.findMany({
      include: {
        product: true,
        user: { select: { id: true, name: true } },
        sale: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async restock(dto: RestockDto) {
    return this.prisma.$transaction(async (tx) => {
      const product = await tx.product.findUnique({
        where: { id: dto.productId },
      });

      if (!product || !product.isActive) {
        throw new NotFoundException('Active product not found');
      }

      if (dto.userId) {
        const user = await tx.user.findUnique({
          where: { id: dto.userId },
        });

        if (!user) {
          throw new NotFoundException('User not found');
        }
      }

      await tx.product.update({
        where: { id: dto.productId },
        data: {
          stockQuantity: { increment: dto.quantity },
        },
      });

      return tx.stockMovement.create({
        data: {
          type: StockMovementType.RESTOCK,
          quantity: dto.quantity,
          note: dto.note ?? 'Stock replenishment',
          productId: dto.productId,
          userId: dto.userId,
        },
        include: { product: true },
      });
    });
  }
}
