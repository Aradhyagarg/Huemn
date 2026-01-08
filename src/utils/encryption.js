const crypto = require('crypto');

const algorithm = 'aes-256-cbc';
const secretKey = process.env.JWT_SECRET ? crypto.createHash('sha256').update(process.env.JWT_SECRET).digest() : crypto.randomBytes(32);
const iv = crypto.randomBytes(16);

// NOTE: In a real production app, the IV should probably be unique per encryption and stored with the ciphertext.
// For simplicity in this task, I will generate a new IV for each encryption and prepend it to the result,
// separating it with a colon.

const encrypt = (text) => {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(algorithm, Buffer.from(secretKey), iv);
  let encrypted = cipher.update(text);
  encrypted = Buffer.concat([encrypted, cipher.final()]);
  return iv.toString('hex') + ':' + encrypted.toString('hex');
};

const decrypt = (text) => {
  let textParts = text.split(':');
  let iv = Buffer.from(textParts.shift(), 'hex');
  let encryptedText = Buffer.from(textParts.join(':'), 'hex');
  let decipher = crypto.createDecipheriv(algorithm, Buffer.from(secretKey), iv);
  let decrypted = decipher.update(encryptedText);
  decrypted = Buffer.concat([decrypted, decipher.final()]);
  return decrypted.toString();
};

module.exports = { encrypt, decrypt };
