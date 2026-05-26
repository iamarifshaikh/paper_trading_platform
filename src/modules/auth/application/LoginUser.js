const { UnauthorizedError } = require('../../../shared/errors/AppError');

class LoginUser {
  constructor({ userRepository, hasher, tokenService }) {
    this.userRepository = userRepository;
    this.hasher = hasher;
    this.tokenService = tokenService;
  }

  async execute({ email, password }) {
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      throw new UnauthorizedError('Invalid email or password', 'INVALID_CREDENTIALS');
    }

    const isPasswordValid = await this.hasher.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedError('Invalid email or password', 'INVALID_CREDENTIALS');
    }

    const token = this.tokenService.generateToken(user);

    return {
      user: user.toDTO(),
      accessToken: token,
    };
  }
}

module.exports = LoginUser;
