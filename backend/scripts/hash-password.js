// Makes a safe hash of the admin password so the real password never sits in .env
//   npm run hash   -> paste the result into ADMIN_PASSWORD_HASH and delete ADMIN_PASSWORD
const readline = require('readline');
const bcrypt = require('bcryptjs');

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
rl.question('Type the new admin password (min 10 characters): ', async (password) => {
  rl.close();
  if (password.length < 10) {
    console.error('Too short. Use at least 10 characters.');
    process.exit(1);
  }
  console.log('\nPut this line in .env (no quotes needed) and remove ADMIN_PASSWORD:\n');
  console.log(`ADMIN_PASSWORD_HASH=${await bcrypt.hash(password, 12)}\n`);
});
