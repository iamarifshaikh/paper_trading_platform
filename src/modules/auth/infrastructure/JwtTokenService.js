const jwt = require('jsonwebtoken');
const env = require('../../../config/environment');

class JwtTokenService {
  constructor() {
    this.secret = env.JWT_SECRET;
    this.expiresIn = env.JWT_EXPIRES_IN;
  }

  generateToken(user) {
    const payload = {
      sub: user.id,
      email: user.email,
    };

    return jwt.sign(payload, this.secret, {
      expiresIn: this.expiresIn,
    });
  }
}

module.exports = JwtTokenService;
