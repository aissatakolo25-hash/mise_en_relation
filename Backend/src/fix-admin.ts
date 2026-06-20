import sequelize from './database/connection';
import bcrypt from 'bcrypt';

const run = async () => {
    await sequelize.authenticate();
    console.log('✅ Connecté');

    // Voir ce qui est dans la table
    const [rows] = await sequelize.query(
        "SELECT id, email, role, mot_de_passe FROM utilisateurs WHERE role = 'ADMIN'"
    ) as [any[], unknown];

    console.log('Admins trouvés :', JSON.stringify(rows, null, 2));

    if (rows.length === 0) {
        console.log('❌ Aucun admin — création...');
        const hash = await bcrypt.hash('admin123', 10);
        await sequelize.query(
            `INSERT INTO utilisateurs (id, email, mot_de_passe, role, prenom, nom, est_suspendu, cree_le, modifie_le)
             VALUES (UUID(), 'admin@admin.com', :hash, 'ADMIN', 'Super', 'Admin', 0, NOW(), NOW())`,
            { replacements: { hash } }
        );
        console.log('✅ Admin créé');
    } else {
        const hash = await bcrypt.hash('admin123', 10);
        await sequelize.query(
            "UPDATE utilisateurs SET mot_de_passe = :hash WHERE role = 'ADMIN'",
            { replacements: { hash } }
        );
        console.log('✅ Mot de passe mis à jour en SQL direct');

        // Vérification immédiate
        const [updated] = await sequelize.query(
            "SELECT email, mot_de_passe FROM utilisateurs WHERE role = 'ADMIN'"
        ) as [any[], unknown];
        console.log('Hash en base :', updated[0]?.mot_de_passe?.substring(0, 20) + '...');

        const ok = await bcrypt.compare('admin123', updated[0]?.mot_de_passe);
        console.log('Vérification bcrypt admin123 :', ok ? '✅ OK' : '❌ ÉCHOUE');
    }

    process.exit(0);
};

run().catch(err => { console.error(err); process.exit(1); });
