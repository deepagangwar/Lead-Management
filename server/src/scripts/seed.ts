import { connectDB } from '../config/db';
import { Lead } from '../models/Lead';
import { User } from '../models/User';

async function seed() {
  await connectDB();

  await Promise.all([User.deleteMany({}), Lead.deleteMany({})]);

  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@smartleads.com',
    password: 'admin123',
    role: 'admin',
  });

  const sales = await User.create({
    name: 'Sales User',
    email: 'sales@smartleads.com',
    password: 'sales123',
    role: 'sales',
  });

  const sampleLeads = [
    { name: 'Rahul Sharma', email: 'rahul@example.com', status: 'Qualified' as const, source: 'Instagram' as const },
    { name: 'Priya Patel', email: 'priya@example.com', status: 'New' as const, source: 'Website' as const },
    { name: 'Amit Kumar', email: 'amit@example.com', status: 'Contacted' as const, source: 'Referral' as const },
    { name: 'Sneha Gupta', email: 'sneha@example.com', status: 'Lost' as const, source: 'Website' as const },
    { name: 'Vikram Singh', email: 'vikram@example.com', status: 'Qualified' as const, source: 'Referral' as const },
    { name: 'Ananya Reddy', email: 'ananya@example.com', status: 'New' as const, source: 'Instagram' as const },
    { name: 'Karan Mehta', email: 'karan@example.com', status: 'Contacted' as const, source: 'Website' as const },
    { name: 'Divya Nair', email: 'divya@example.com', status: 'Qualified' as const, source: 'Instagram' as const },
    { name: 'Rohan Das', email: 'rohan@example.com', status: 'New' as const, source: 'Referral' as const },
    { name: 'Meera Joshi', email: 'meera@example.com', status: 'Contacted' as const, source: 'Instagram' as const },
    { name: 'Arjun Iyer', email: 'arjun@example.com', status: 'Qualified' as const, source: 'Website' as const },
    { name: 'Pooja Verma', email: 'pooja@example.com', status: 'Lost' as const, source: 'Referral' as const },
  ];

  await Lead.insertMany(
    sampleLeads.map((lead, index) => ({
      ...lead,
      createdBy: index % 2 === 0 ? admin._id : sales._id,
    }))
  );

  console.log('Seed completed!');
  console.log('Admin: admin@smartleads.com / admin123');
  console.log('Sales: sales@smartleads.com / sales123');
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
