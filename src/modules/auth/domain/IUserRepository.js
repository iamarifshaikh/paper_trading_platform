/* eslint-disable no-unused-vars */
class IUserRepository {
  async findById(id) {
    throw new Error('Method findById() must be implemented');
  }

  async findByEmail(email) {
    throw new Error('Method findByEmail() must be implemented');
  }

  async create(user, initialBalance) {
    throw new Error('Method create() must be implemented');
  }
}

module.exports = IUserRepository;
