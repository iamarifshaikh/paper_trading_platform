const { NotFoundError } = require('../../../shared/errors/AppError');

class GetUserProfile {
  constructor({ userRepository }) {
    this.userRepository = userRepository;
  }

  async execute(id) {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new NotFoundError('User not found', 'USER_NOT_FOUND');
    }

    return user.toDTO();
  }
}

module.exports = GetUserProfile;
