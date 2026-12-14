import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { LoginDto, SignupDto } from './authentication.dto.js';

const validSignup = {
  username: 'Ahmed Ali',
  email: 'ahmed@test.com',
  phone: '+201142951602',
  password: 'Mahmoud@12345',
  confirmPassword: 'Mahmoud@12345',
};

const messages = async (cls: new () => object, plain: object) =>
  (await validate(plainToInstance(cls, plain))).flatMap((error) =>
    Object.values(error.constraints ?? {}),
  );

describe('Auth DTOs (class-validator)', () => {
  it('accepts a valid signup', async () => {
    expect(await messages(SignupDto, validSignup)).toEqual([]);
  });

  it('rejects a different confirmPassword', async () => {
    expect(
      await messages(SignupDto, { ...validSignup, confirmPassword: 'nope' }),
    ).toEqual(['confirmPassword must match password']);
  });

  it('rejects bad email, phone, password and username', async () => {
    const result = await messages(SignupDto, {
      username: 'Ahmed',
      email: 'bad',
      phone: '123',
      password: 'weak',
      confirmPassword: 'weak',
    });
    expect(result).toEqual(
      expect.arrayContaining([
        'username must be first and last name',
        'email must be an email',
        'phone must be a phone number',
        'password is not strong enough',
      ]),
    );
  });

  it('login only needs email and password', async () => {
    expect(
      await messages(LoginDto, { email: 'a@b.com', password: 'Mahmoud@12345' }),
    ).toEqual([]);
  });
});
