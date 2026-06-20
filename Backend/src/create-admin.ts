import { connectDB } from './database/connection';
import { User } from './models/user.model';
import bcrypt from 'bcrypt';

const createAdmin = async () => {
    await connectDB();

    const existing = await User.findOne({ where: { role: 'ADMIN' } });
    if (existing) {
        console.log(`✅ Admin déjà présent : ${existing.email}`);
        process.exit(0);
    }

    const password = await bcrypt.hash('admin123', 10);
    await User.create({
        email: 'admin@servicehub.com',
        password,
        role: 'ADMIN',
        firstName: 'Super',
        lastName: 'Admin',
    });

    console.log('✅ Admin créé avec succès');
    console.log('📧 Email    : admin@servicehub.com');
    console.log('🔑 Password : admin123');
    process.exit(0);
};

createAdmin().catch(err => { console.error(err); process.exit(1); });
