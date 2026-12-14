import { Module } from '@nestjs/common';
import { SecurityModule } from '../../common/module/security.module.js';
import { UserRepository } from '../../common/repository/user.repository.js';
import { UserModel } from '../../model/user.model.js';
import { AuthenticationController } from './authentication.controller.js';
import { AuthenticationService } from './authentication.service.js';

@Module({
  imports: [UserModel, SecurityModule],
  controllers: [AuthenticationController],
  providers: [AuthenticationService, UserRepository],
  exports: [AuthenticationService],
})
export class AuthenticationModule {}
