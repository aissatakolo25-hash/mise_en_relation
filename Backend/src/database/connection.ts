import { Sequelize } from 'sequelize';
import { config } from '../config/app.config';

const sequelize = new Sequelize(
    config.db.name,
    config.db.user,
    config.db.pass,
    {
        host: config.db.host,
        port: config.db.port,
        dialect: 'mysql',
        logging: false,
        define: {
            timestamps: true,
            underscored: false
        }
    }
);

const MAX_RETRIES = 5;
const RETRY_DELAY_MS = 3000;

const ensureDatabaseExists = async () => {
    const tmp = new Sequelize('', config.db.user, config.db.pass, {
        host: config.db.host,
        port: config.db.port,
        dialect: 'mysql',
        logging: false,
    });
    await tmp.query(`CREATE DATABASE IF NOT EXISTS \`${config.db.name}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`);
    await tmp.close();
    console.log(`Database '${config.db.name}' ready.`);
};

export const connectDB = async () => {
    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
        try {
            await ensureDatabaseExists();
            await sequelize.authenticate();
            console.log('MySQL connection established.');

            await sequelize.query('SET FOREIGN_KEY_CHECKS = 0');
            await sequelize.sync();
            await sequelize.query('SET FOREIGN_KEY_CHECKS = 1');

            const [cols] = await sequelize.query(
                `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
                 WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'demandes'`
            ) as [Array<{ COLUMN_NAME: string }>, unknown];
            const existing = cols.map((c: any) => c.COLUMN_NAME);
            const alterParts: string[] = [];
            if (!existing.includes('titre'))               alterParts.push(`ADD COLUMN titre                VARCHAR(255) NOT NULL DEFAULT '' AFTER prestataire_id`);
            if (!existing.includes('budget'))              alterParts.push(`ADD COLUMN budget               DECIMAL(12,2) DEFAULT NULL AFTER titre`);
            if (!existing.includes('delai'))               alterParts.push(`ADD COLUMN delai                DATE DEFAULT NULL AFTER budget`);
            if (!existing.includes('prestataire_prefere')) alterParts.push(`ADD COLUMN prestataire_prefere  TINYINT(1) NOT NULL DEFAULT 0`);
            if (!existing.includes('metadata'))            alterParts.push(`ADD COLUMN metadata             JSON DEFAULT NULL`);
            if (alterParts.length) {
                await sequelize.query(`ALTER TABLE demandes ${alterParts.join(', ')}`);
                console.log('Columns added to demandes table.');
            }

            const [prestCols] = await sequelize.query(
                `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
                 WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'prestataires'`
            ) as [Array<{ COLUMN_NAME: string }>, unknown];
            const prestExisting = prestCols.map((c: any) => c.COLUMN_NAME);
            const prestAlterParts: string[] = [];
            if (!prestExisting.includes('numero_mobile_money'))  prestAlterParts.push(`ADD COLUMN numero_mobile_money  VARCHAR(20) DEFAULT NULL`);
            if (!prestExisting.includes('operateur_mobile_money')) prestAlterParts.push(`ADD COLUMN operateur_mobile_money VARCHAR(20) DEFAULT NULL`);
            if (prestAlterParts.length) {
                await sequelize.query(`ALTER TABLE prestataires ${prestAlterParts.join(', ')}`);
                console.log('Columns added to prestataires table.');
            }

            // ── Colonnes paiement/séquestre/remboursement dans commandes ──────
            const [cmdCols] = await sequelize.query(
                `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
                 WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'commandes'`
            ) as [Array<{ COLUMN_NAME: string }>, unknown];
            const cmdExisting = cmdCols.map((c: any) => c.COLUMN_NAME);
            const cmdAlterParts: string[] = [];
            if (!cmdExisting.includes('statut_paiement'))             cmdAlterParts.push(`ADD COLUMN statut_paiement             ENUM('PENDING','COMPLETED','FAILED','REFUNDED') DEFAULT NULL`);
            if (!cmdExisting.includes('id_transaction'))              cmdAlterParts.push(`ADD COLUMN id_transaction              VARCHAR(255) DEFAULT NULL UNIQUE`);
            if (!cmdExisting.includes('jeton_cinetpay'))              cmdAlterParts.push(`ADD COLUMN jeton_cinetpay              TEXT DEFAULT NULL`);
            if (!cmdExisting.includes('url_paiement'))                cmdAlterParts.push(`ADD COLUMN url_paiement                TEXT DEFAULT NULL`);
            if (!cmdExisting.includes('metadonnees_paiement'))        cmdAlterParts.push(`ADD COLUMN metadonnees_paiement        JSON DEFAULT NULL`);
            if (!cmdExisting.includes('paye_le'))                     cmdAlterParts.push(`ADD COLUMN paye_le                     DATETIME DEFAULT NULL`);
            if (!cmdExisting.includes('statut_sequestre'))            cmdAlterParts.push(`ADD COLUMN statut_sequestre            ENUM('HELD','RELEASED','REFUNDED','DISPUTED') DEFAULT NULL`);
            if (!cmdExisting.includes('bloque_le'))                   cmdAlterParts.push(`ADD COLUMN bloque_le                   DATETIME DEFAULT NULL`);
            if (!cmdExisting.includes('libere_le'))                   cmdAlterParts.push(`ADD COLUMN libere_le                   DATETIME DEFAULT NULL`);
            if (!cmdExisting.includes('motif_liberation'))            cmdAlterParts.push(`ADD COLUMN motif_liberation            TEXT DEFAULT NULL`);
            if (!cmdExisting.includes('liberation_prevue_le'))        cmdAlterParts.push(`ADD COLUMN liberation_prevue_le        DATETIME DEFAULT NULL`);
            if (!cmdExisting.includes('statut_remboursement'))        cmdAlterParts.push(`ADD COLUMN statut_remboursement        ENUM('PENDING','APPROVED','REJECTED','PROCESSED','FAILED') DEFAULT NULL`);
            if (!cmdExisting.includes('montant_remboursement'))       cmdAlterParts.push(`ADD COLUMN montant_remboursement       DECIMAL(12,2) DEFAULT NULL`);
            if (!cmdExisting.includes('remboursement_demande_par'))   cmdAlterParts.push(`ADD COLUMN remboursement_demande_par   CHAR(36) DEFAULT NULL`);
            if (!cmdExisting.includes('remboursement_approuve_par'))  cmdAlterParts.push(`ADD COLUMN remboursement_approuve_par  CHAR(36) DEFAULT NULL`);
            if (!cmdExisting.includes('remboursement_approuve_le'))   cmdAlterParts.push(`ADD COLUMN remboursement_approuve_le   DATETIME DEFAULT NULL`);
            if (!cmdExisting.includes('remboursement_traite_le'))     cmdAlterParts.push(`ADD COLUMN remboursement_traite_le     DATETIME DEFAULT NULL`);
            if (!cmdExisting.includes('motif_rejet_remboursement'))   cmdAlterParts.push(`ADD COLUMN motif_rejet_remboursement   TEXT DEFAULT NULL`);
            if (!cmdExisting.includes('demande_id'))                  cmdAlterParts.push(`ADD COLUMN demande_id                  CHAR(36) DEFAULT NULL`);
            if (cmdAlterParts.length) {
                await sequelize.query(`ALTER TABLE commandes ${cmdAlterParts.join(', ')}`);
                console.log(`${cmdAlterParts.length} column(s) added to commandes table.`);
            }

            console.log('Models synchronized.');
            return;
        } catch (error) {
            console.error(`Attempt ${attempt}/${MAX_RETRIES} failed:`, (error as Error).message);

            if (attempt === MAX_RETRIES) {
                console.error('Cannot connect to MySQL after several attempts.');
                process.exit(1);
            }

            await new Promise(res => setTimeout(res, RETRY_DELAY_MS));
        }
    }
};

export default sequelize;
