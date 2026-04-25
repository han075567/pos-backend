const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');
const cron = require('node-cron');

const backupDir = path.join(__dirname, '../../backups');
if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir, { recursive: true });

const performBackup = () => {
    const date = new Date().toISOString().replace(/[:.]/g, '-');
    const backupPath = path.join(backupDir, `backup-${date}.gz`);
    const uri = process.env.MONGO_URI;
    if (!uri) {
        console.error('MONGO_URI not set – cannot backup');
        return;
    }
    const cmd = `mongodump --uri="${uri}" --archive="${backupPath}" --gzip`;
    exec(cmd, (error, stdout, stderr) => {
        if (error) console.error(`Backup error: ${error}`);
        else console.log(`Backup successful: ${backupPath}`);
    });
};

cron.schedule('0 2 * * *', () => {
    console.log('Running scheduled backup...');
    performBackup();
});

console.log('Backup scheduler started (daily at 2 AM).');
