import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { SecurityService } from '../../common/module/security.service.js';
import { UserRepository } from '../../common/repository/user.repository.js';
import { AuthenticationService } from './authentication.service.js';

describe('AuthenticationService', () => {
  let service: AuthenticationService;
  const userRepository = { findOne: vi.fn(), createOne: vi.fn() };
  const securityService = { compare: vi.fn() };
  const signupDto = {
    username: 'Ahmed Ali',
    email: 'ahmed@test.com',
    phone: '+201142951602',
    password: 'Mahmoud@12345',
    confirmPassword: 'Mahmoud@12345',
  };

  beforeEach(async () => {
    vi.resetAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthenticationService,
        { provide: UserRepository, useValue: userRepository },
        { provide: SecurityService, useValue: securityService },
      ],
    }).compile();

    service = module.get<AuthenticationService>(AuthenticationService);
  });

  it('signup creates the user', async () => {
    userRepository.findOne.mockResolvedValue(null);
    userRepository.createOne.mockResolvedValue({ toJSON: () => ({ id: '1' }) });

    expect(await service.signup(signupDto)).toEqual({ id: '1' });
    expect(userRepository.createOne).toHaveBeenCalledWith({
      data: {
        email: 'ahmed@test.com',
        username: 'Ahmed Ali',
        password: 'Mahmoud@12345',
        phone: '+201142951602',
      },
    });
  });

  it('signup rejects a used email', async () => {
    userRepository.findOne.mockResolvedValue({ id: '1' });
    await expect(service.signup(signupDto)).rejects.toThrow(ConflictException);
  });

  it('login returns the account', async () => {
    userRepository.findOne.mockResolvedValue({
      password: 'hash',
      toJSON: () => ({ id: '1' }),
    });
    securityService.compare.mockResolvedValue(true);

    expect(
      await service.login({ email: 'ahmed@test.com', password: 'x' }),
    ).toEqual({ id: '1' });
  });

  it('login fails for a missing account or wrong password', async () => {
    userRepository.findOne.mockResolvedValue(null);
    await expect(
      service.login({ email: 'a@b.com', password: 'x' }),
    ).rejects.toThrow(NotFoundException);

    userRepository.findOne.mockResolvedValue({ password: 'hash' });
    securityService.compare.mockResolvedValue(false);
    await expect(
      service.login({ email: 'a@b.com', password: 'x' }),
    ).rejects.toThrow(NotFoundException);
  });
});
