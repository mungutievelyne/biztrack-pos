import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, StockMovementType } from '@prisma/client';
import { randomUUID } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateSaleDto } from './dto/create-sale.dto.js';

@Injectable()
export class SalesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.sale.findMany({
      include: {
        items: { include: { product: true } },
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const sale = await this.prisma.sale.findUnique({
      where: { id },
      include: {
        items: { include: { product: true } },
        user: { select: { id: true, name: true, email: true } },
      },
    });

    if (!sale) {
      throw new NotFoundException('Sale not found');
    }

    return sale;
  }

  async create(dto: CreateSaleDto) {
    return this.prisma.$transaction(async (tx) => {
      const user = await tx.user.findUnique({
        where: { id: dto.userId },
      });

      if (!user) {
        throw new NotFoundException('Cashier not found');
      }

      const productIds = [...new Set(dto.items.map((item) => item.productId))];

      const products = await tx.product.findMany({
        where: { id: { in: productIds }, isActive: true },
      });

      const productMap = new Map(products.map((product) => [product.id, product]));

      let subtotal = new Prisma.Decimal(0);

      for (const item of dto.items) {
        const product = productMap.get(item.productId);

        if (!product) {
          throw new NotFoundException(
            `Product ${item.productId} not found or inactive`,
          );
        }

        if (product.stockQuantity < item.quantity) {
          throw new BadRequestException(
            `Insufficient stock for ${product.name}`,
          );
        }

        subtotal = subtotal.plus(
          product.sellingPrice.mul(item.quantity),
        );
      }

      const discount = new Prisma.Decimal(dto.discount ?? 0);

      if (discount.greaterThan(subtotal)) {
        throw new BadRequestException('Discount cannot exceed subtotal');
      }

      const total = subtotal.minus(discount);

      const sale = await tx.sale.create({
        data: {
          receiptNumber: `BT-${randomUUID()}`,
          subtotal,
          discount,
          total,
          paymentMethod: dto.paymentMethod,
          userId: dto.userId,
        },
      });

      for (const item of dto.items) {
        const product = productMap.get(item.productId)!;
        const lineTotal = product.sellingPrice.mul(item.quantity);

        const stockUpdate = await tx.product.updateMany({
          where: {
            id: item.productId,
            isActive: true,
            stockQuantity: { gte: item.quantity },
          },
          data: {
            stockQuantity: { decrement: item.quantity },
          },
        });

        if (stockUpdate.count !== 1) {
          throw new BadRequestException(
            `Insufficient stock for ${product.name}`,
          );
        }

        await tx.saleItem.create({
          data: {
            saleId: sale.id,
            productId: product.id,
            quantity: item.quantity,
            unitPrice: product.sellingPrice,
            lineTotal,
          },
        });

        await tx.stockMovement.create({
          data: {
            type: StockMovementType.SALE,
            quantity: -item.quantity,
            note: `Sale ${sale.receiptNumber}`,
            productId: product.id,
            userId: dto.userId,
            saleId: sale.id,
          },
        });
      }

      return tx.sale.findUnique({
        where: { id: sale.id },
        include: {
          items: { include: { product: true } },
          user: { select: { id: true, name: true, email: true } },
        },
      });
    });
  }
}
