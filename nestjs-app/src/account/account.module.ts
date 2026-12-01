import { Module } from '@nestjs/common';
import { OrderLabModule } from '../order-lab.module.js';
import { AuthController } from './auth.controller.js';
import { MeController } from './me.controller.js';

/** Login (token issuing) and the caller's profile. */
@Module({ imports: [OrderLabModule], controllers: [AuthController, MeController] })
export class AccountModule {}
