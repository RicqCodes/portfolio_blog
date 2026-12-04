// Prints a value for ADMIN_PASSWORD_HASH. The password is read from stdin so it stays out of shell history:
//   npm run hash-password        (type the password, then Enter)
import { createInterface } from 'readline';
import { hashPassword } from '../auth/password';

const MIN_LENGTH = 12;

const rl = createInterface({ input: process.stdin, output: process.stderr, terminal: false });
process.stderr.write('Admin password: ');
rl.once('line', (password) => {
  rl.close();
  if (password.length < MIN_LENGTH) {
    process.stderr.write(`\nUse at least ${MIN_LENGTH} characters.\n`);
    process.exit(1);
  }
  process.stdout.write(`\nADMIN_PASSWORD_HASH=${hashPassword(password)}\n`);
});
