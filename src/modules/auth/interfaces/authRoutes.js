const express = require('express');
const validate = require('../../../shared/middleware/validator');
const authGuard = require('../../../shared/middleware/authGuard');
const { registerSchema, loginSchema } = require('./authValidators');
const AuthController = require('./AuthController');

const PrismaUserRepository = require('../infrastructure/PrismaUserRepository');
const BcryptHasher = require('../infrastructure/BcryptHasher');
const JwtTokenService = require('../infrastructure/JwtTokenService');

const RegisterUser = require('../application/RegisterUser');
const LoginUser = require('../application/LoginUser');
const GetUserProfile = require('../application/GetUserProfile');

const router = express.Router();


const userRepository = new PrismaUserRepository();
const hasher = new BcryptHasher();
const tokenService = new JwtTokenService();

const registerUserUseCase = new RegisterUser({ userRepository, hasher, tokenService });
const loginUserUseCase = new LoginUser({ userRepository, hasher, tokenService });
const getUserProfileUseCase = new GetUserProfile({ userRepository });

const controller = new AuthController({
  registerUserUseCase,
  loginUserUseCase,
  getUserProfileUseCase,
});

router.post('/register', validate({ body: registerSchema }), controller.register);
router.post('/login', validate({ body: loginSchema }), controller.login);
router.get('/profile', authGuard, controller.profile);

module.exports = router;
