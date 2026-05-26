const env = require('../../../config/environment');
const { ConflictError } = require('../../../shared/errors/AppError');

class RegisterUser {
  constructor({ userRepository, hasher, tokenService }) {
    this.userRepository = userRepository;
    this.hasher = hasher;
    this.tokenService = tokenService;
    this.initialBalance = env.INITIAL_WALLET_BALANCE;
  }

  async execute({ email, password, firstName, lastName }) {
    const existingUser = await this.userRepository.findByEmail(email);
    if (existingUser) {
      throw new ConflictError('Email address is already in use', 'EMAIL_ALREADY_EXISTS');
    }

    const passwordHash = await this.hasher.hash(password);

    const newUser = await this.userRepository.create(
      {
        email,
        passwordHash,
        firstName,
        lastName,
      },
      this.initialBalance
    );

    const token = this.tokenService.generateToken(newUser);

    return {
      user: newUser.toDTO(),
      accessToken: token,
    };
  }
}

module.exports = RegisterUser;
