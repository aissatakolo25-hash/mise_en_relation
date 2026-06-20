import { connectDB } from './database/connection';
import { User } from './models/user.model';
import bcrypt from 'bcrypt';

const run = async () => {
    await connectDB();
    const admin = await User.findOne({ where: { role: 'ADMIN' } });
    if (!admin) { console.log('❌ Aucun admin trouvé'); process.exit(1); }
    await admin.update({ password: await bcrypt.hash('admin123', 10) });
    console.log(`✅ Mot de passe réinitialisé pour : ${admin.email}`);
    console.log('🔑 Nouveau mot de passe : admin123');
    process.exit(0);
};

run().catch(err => { console.error(err); process.exit(1); });
