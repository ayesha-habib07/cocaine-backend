const emailService = require('./emailService');
const { verifyEmailConfig } = require('./emailConfig');
const { testEmailService } = require('./testEmail');

module.exports = {
  emailService,
  verifyEmailConfig,
  testEmailService
};
