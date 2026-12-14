import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ProviderEnum } from '../../common/enum/user.enum.js';
import type { IUser } from '../../common/interface/user.interface.js';
import { SecurityService } from '../../common/module/security.service.js';
import { UserRepository } from '../../common/repository/user.repository.js';
import type { LoginDto, SignupDto } from './Dto/authentication.dto.js';

@Injectable()
export class AuthenticationService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly securityService: SecurityService,
  ) {}

  async signup({
    email,
    password,
    phone,
    username,
  }: SignupDto): Promise<IUser> {
    const exist = await this.userRepository.findOne({ filter: { email } });
    if (exist) {
      throw new ConflictException('Email exist');
    }
    // Hooks Hash Password
    const user = await this.userRepository.createOne({
      data: { email, username, password, phone },
    });
    return user.toJSON();
  }

  async login({ email, password }: LoginDto): Promise<IUser> {
    const account = await this.userRepository.findOne({
      filter: { email, provider: ProviderEnum.SYSTEM },
    });
    if (!account) {
      throw new NotFoundException('Invalid login data');
    }

    const match = await this.securityService.compare(
      password,
      account.password,
    );
    if (!match) {
      throw new NotFoundException('Invalid login data');
    }
    return account.toJSON();
  }
}
