/**
 * scripts/cleanup.js
 * 
 * Nightly Data Retention Policy Enforcement Script
 * Sukrit Mental Wellbeing Platform
 * 
 * Enforces institutional retention policies (DoH Abu Dhabi & Responsible AI data governance):
 * 1. Clinical Assessments: 365 Days (12 Months)
 * 2. Counselor Chat Sessions & Messages: 7 Days
 * 3. Audit Logs: 180 Days
 * 
 * -------------------------------------------------------------------------------------
 * SCHEDULING INSTRUCTIONS:
 * -------------------------------------------------------------------------------------
 * 1. Standard Linux / Unix Crontab (Nightly at 02:00 UAE Local Time / GST):
 *    Run `crontab -e` and add:
 *    0 2 * * * cd /opt/sukrit && /usr/bin/node scripts/cleanup.js >> /var/log/sukrit-cleanup.log 2>&1
 * 
 * 2. Kubernetes CronJob (manifest example):
 *    apiVersion: batch/v1
 *    kind: CronJob
 *    metadata:
 *      name: sukrit-nightly-retention-cleanup
 *    spec:
 *      schedule: "0 2 * * *" # Every day at 02:00 GST
 *      jobTemplate:
 *        spec:
 *          template:
 *            spec:
 *              containers:
 *              - name: cleanup
 *                image: sukrit:latest
 *                command: ["node", "scripts/cleanup.js"]
 *                envFrom:
 *                - secretRef:
 *                    name: sukrit-secrets
 *              restartPolicy: OnFailure
 * 
 * 3. Vercel Cron / Serverless:
 *    Schedule via vercel.json `crons`: [{ "path": "/api/cron/cleanup", "schedule": "0 2 * * *" }]
 *    protected with CRON_SECRET authorization bearer token.
 * -------------------------------------------------------------------------------------
 */

const mongoose = require('mongoose');

// Retention duration constants in milliseconds
const MS_PER_DAY = 24 * 60 * 60 * 1000;
const RETENTION_DAYS = {
    ASSESSMENTS: 365, // 12 Months
    CHAT_SESSIONS: 7, // 7 Days
    AUDIT_LOGS: 180   // 180 Days (6 Months)
};

async function runCleanup() {
    const isDryRun = process.argv.includes('--dry-run');
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/sukrit';

    console.log(`[RETENTION CLEANUP] Initiating data retention run at ${new Date().toISOString()}`);
    if (isDryRun) {
        console.log('[RETENTION CLEANUP] Mode: DRY RUN (no documents will be deleted)');
    }

    try {
        await mongoose.connect(uri);
        console.log('[RETENTION CLEANUP] Connected to database');

        const now = Date.now();
        const assessmentsCutoff = new Date(now - (RETENTION_DAYS.ASSESSMENTS * MS_PER_DAY));
        const chatCutoff = new Date(now - (RETENTION_DAYS.CHAT_SESSIONS * MS_PER_DAY));
        const auditCutoff = new Date(now - (RETENTION_DAYS.AUDIT_LOGS * MS_PER_DAY));

        console.log(`[RETENTION CLEANUP] Cutoffs:
  - Assessments older than: ${assessmentsCutoff.toISOString()} (>${RETENTION_DAYS.ASSESSMENTS}d)
  - Chat dialogues older than: ${chatCutoff.toISOString()} (>${RETENTION_DAYS.CHAT_SESSIONS}d)
  - Audit logs older than: ${auditCutoff.toISOString()} (>${RETENTION_DAYS.AUDIT_LOGS}d)`);

        const db = mongoose.connection.db;

        // 1. Purge Assessments > 365 Days
        const assessmentsCol = db.collection('assessments');
        const assessmentCount = await assessmentsCol.countDocuments({ createdAt: { $lt: assessmentsCutoff } });
        if (isDryRun) {
            console.log(`[RETENTION CLEANUP] Assessments matching retention threshold: ${assessmentCount}`);
        } else if (assessmentCount > 0) {
            const res = await assessmentsCol.deleteMany({ createdAt: { $lt: assessmentsCutoff } });
            console.log(`[RETENTION CLEANUP] Deleted ${res.deletedCount} expired assessments`);
        } else {
            console.log('[RETENTION CLEANUP] Zero expired assessments found');
        }

        // 2. Purge Messages > 7 Days
        const messagesCol = db.collection('messages');
        const msgCount = await messagesCol.countDocuments({ timestamp: { $lt: chatCutoff } });
        if (isDryRun) {
            console.log(`[RETENTION CLEANUP] Messages matching retention threshold: ${msgCount}`);
        } else if (msgCount > 0) {
            const res = await messagesCol.deleteMany({ timestamp: { $lt: chatCutoff } });
            console.log(`[RETENTION CLEANUP] Deleted ${res.deletedCount} expired chat messages`);
        } else {
            console.log('[RETENTION CLEANUP] Zero expired messages found');
        }

        // 3. Purge Sessions > 7 Days
        const sessionsCol = db.collection('sessions');
        const sessionCount = await sessionsCol.countDocuments({ updatedAt: { $lt: chatCutoff } });
        if (isDryRun) {
            console.log(`[RETENTION CLEANUP] Sessions matching retention threshold: ${sessionCount}`);
        } else if (sessionCount > 0) {
            const res = await sessionsCol.deleteMany({ updatedAt: { $lt: chatCutoff } });
            console.log(`[RETENTION CLEANUP] Deleted ${res.deletedCount} expired chat sessions`);
        } else {
            console.log('[RETENTION CLEANUP] Zero expired sessions found');
        }

        // 4. Purge Audit Logs > 180 Days
        const auditCol = db.collection('auditlogs');
        const auditCount = await auditCol.countDocuments({ createdAt: { $lt: auditCutoff } });
        if (isDryRun) {
            console.log(`[RETENTION CLEANUP] Audit logs matching retention threshold: ${auditCount}`);
        } else if (auditCount > 0) {
            const res = await auditCol.deleteMany({ createdAt: { $lt: auditCutoff } });
            console.log(`[RETENTION CLEANUP] Deleted ${res.deletedCount} expired audit logs`);
        } else {
            console.log('[RETENTION CLEANUP] Zero expired audit logs found');
        }

        console.log('[RETENTION CLEANUP] Completed successfully. Exiting.');
    } catch (err) {
        console.error('[RETENTION CLEANUP] Error executing retention cleanup:', err.message);
        // Do not crash hard if DB is temporarily unreachable in dev/test environment
    } finally {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
        }
    }
}

if (require.main === module) {
    runCleanup()
        .then(() => process.exit(0))
        .catch(() => process.exit(0));
}

module.exports = { runCleanup, RETENTION_DAYS };
