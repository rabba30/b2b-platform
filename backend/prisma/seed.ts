import { PrismaClient } from '@prisma/client';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

// Permission definitions
const permissions = [
  // Auth
  { name: 'auth.login', module: 'auth', action: 'login', description: 'Login to the system' },
  { name: 'auth.register', module: 'auth', action: 'register', description: 'Register new user' },
  { name: 'auth.logout', module: 'auth', action: 'logout', description: 'Logout from the system' },

  // Users
  { name: 'users.view', module: 'users', action: 'view', description: 'View users' },
  { name: 'users.create', module: 'users', action: 'create', description: 'Create users' },
  { name: 'users.update', module: 'users', action: 'update', description: 'Update users' },
  { name: 'users.delete', module: 'users', action: 'delete', description: 'Delete users' },
  { name: 'users.suspend', module: 'users', action: 'suspend', description: 'Suspend users' },

  // Roles
  { name: 'roles.view', module: 'roles', action: 'view', description: 'View roles' },
  { name: 'roles.create', module: 'roles', action: 'create', description: 'Create roles' },
  { name: 'roles.update', module: 'roles', action: 'update', description: 'Update roles' },
  { name: 'roles.delete', module: 'roles', action: 'delete', description: 'Delete roles' },

  // Permissions
  { name: 'permissions.view', module: 'permissions', action: 'view', description: 'View permissions' },
  { name: 'permissions.manage', module: 'permissions', action: 'manage', description: 'Manage permissions' },

  // Factories
  { name: 'factories.view', module: 'factories', action: 'view', description: 'View factories' },
  { name: 'factories.create', module: 'factories', action: 'create', description: 'Create factories' },
  { name: 'factories.update', module: 'factories', action: 'update', description: 'Update factories' },
  { name: 'factories.delete', module: 'factories', action: 'delete', description: 'Delete factories' },
  { name: 'factories.approve', module: 'factories', action: 'approve', description: 'Approve factories' },
  { name: 'factories.manage_members', module: 'factories', action: 'manage_members', description: 'Manage factory members' },
  { name: 'factories.view_dashboard', module: 'factories', action: 'view_dashboard', description: 'View factory dashboard' },
  { name: 'factories.manage_settings', module: 'factories', action: 'manage_settings', description: 'Manage factory settings' },
  { name: 'factories.manage_bank_info', module: 'factories', action: 'manage_bank_info', description: 'Manage factory bank information' },
  { name: 'factories.manage_legal_info', module: 'factories', action: 'manage_legal_info', description: 'Manage factory legal information' },

  // Stores
  { name: 'stores.view', module: 'stores', action: 'view', description: 'View stores' },
  { name: 'stores.create', module: 'stores', action: 'create', description: 'Create stores' },
  { name: 'stores.update', module: 'stores', action: 'update', description: 'Update stores' },
  { name: 'stores.delete', module: 'stores', action: 'delete', description: 'Delete stores' },
  { name: 'stores.approve', module: 'stores', action: 'approve', description: 'Approve stores' },

  // Organizations
  { name: 'organizations.view', module: 'organizations', action: 'view', description: 'View organizations' },
  { name: 'organizations.create', module: 'organizations', action: 'create', description: 'Create organizations' },
  { name: 'organizations.update', module: 'organizations', action: 'update', description: 'Update organizations' },
  { name: 'organizations.delete', module: 'organizations', action: 'delete', description: 'Delete organizations' },
  { name: 'organizations.approve', module: 'organizations', action: 'approve', description: 'Approve organizations' },
  { name: 'organizations.suspend', module: 'organizations', action: 'suspend', description: 'Suspend organizations' },
  { name: 'organizations.manage_members', module: 'organizations', action: 'manage_members', description: 'Manage organization members' },

  // Branches
  { name: 'branches.view', module: 'branches', action: 'view', description: 'View branches' },
  { name: 'branches.create', module: 'branches', action: 'create', description: 'Create branches' },
  { name: 'branches.update', module: 'branches', action: 'update', description: 'Update branches' },
  { name: 'branches.delete', module: 'branches', action: 'delete', description: 'Delete branches' },

  // Organization Documents
  { name: 'organization_documents.view', module: 'organization_documents', action: 'view', description: 'View organization documents' },
  { name: 'organization_documents.upload', module: 'organization_documents', action: 'upload', description: 'Upload organization documents' },
  { name: 'organization_documents.delete', module: 'organization_documents', action: 'delete', description: 'Delete organization documents' },
  { name: 'organization_documents.verify', module: 'organization_documents', action: 'verify', description: 'Verify organization documents' },

  // Categories
  { name: 'categories.view', module: 'categories', action: 'view', description: 'View categories' },
  { name: 'categories.create', module: 'categories', action: 'create', description: 'Create categories' },
  { name: 'categories.update', module: 'categories', action: 'update', description: 'Update categories' },
  { name: 'categories.delete', module: 'categories', action: 'delete', description: 'Delete categories' },

  // Brands
  { name: 'brands.view', module: 'brands', action: 'view', description: 'View brands' },
  { name: 'brands.create', module: 'brands', action: 'create', description: 'Create brands' },
  { name: 'brands.update', module: 'brands', action: 'update', description: 'Update brands' },
  { name: 'brands.delete', module: 'brands', action: 'delete', description: 'Delete brands' },

  // Units
  { name: 'units.view', module: 'units', action: 'view', description: 'View units' },
  { name: 'units.create', module: 'units', action: 'create', description: 'Create units' },
  { name: 'units.update', module: 'units', action: 'update', description: 'Update units' },
  { name: 'units.delete', module: 'units', action: 'delete', description: 'Delete units' },

  // Products
  { name: 'products.view', module: 'products', action: 'view', description: 'View products' },
  { name: 'products.create', module: 'products', action: 'create', description: 'Create products' },
  { name: 'products.update', module: 'products', action: 'update', description: 'Update products' },
  { name: 'products.delete', module: 'products', action: 'delete', description: 'Delete products' },
  { name: 'products.manage_inventory', module: 'products', action: 'manage_inventory', description: 'Manage product inventory' },

  // Orders
  { name: 'orders.view', module: 'orders', action: 'view', description: 'View orders' },
  { name: 'orders.create', module: 'orders', action: 'create', description: 'Create orders' },
  { name: 'orders.update', module: 'orders', action: 'update', description: 'Update orders' },
  { name: 'orders.cancel', module: 'orders', action: 'cancel', description: 'Cancel orders' },

  // Invoices
  { name: 'invoices.view', module: 'invoices', action: 'view', description: 'View invoices' },
  { name: 'invoices.create', module: 'invoices', action: 'create', description: 'Create invoices' },
  { name: 'invoices.update', module: 'invoices', action: 'update', description: 'Update invoices' },
  { name: 'invoices.export', module: 'invoices', action: 'export', description: 'Export invoices' },

  // Payments
  { name: 'payments.view', module: 'payments', action: 'view', description: 'View payments' },
  { name: 'payments.verify', module: 'payments', action: 'verify', description: 'Verify payments' },
  { name: 'payments.reject', module: 'payments', action: 'reject', description: 'Reject payments' },

  // Inventory
  { name: 'inventory.view', module: 'inventory', action: 'view', description: 'View inventory' },
  { name: 'inventory.update', module: 'inventory', action: 'update', description: 'Update inventory' },

  // Support
  { name: 'support.view', module: 'support', action: 'view', description: 'View support tickets' },
  { name: 'support.create', module: 'support', action: 'create', description: 'Create support tickets' },
  { name: 'support.reply', module: 'support', action: 'reply', description: 'Reply to support tickets' },

  // Reports
  { name: 'reports.view', module: 'reports', action: 'view', description: 'View reports' },
  { name: 'reports.export', module: 'reports', action: 'export', description: 'Export reports' },

  // Admin
  { name: 'admin.view', module: 'admin', action: 'view', description: 'View admin panel' },
  { name: 'admin.manage', module: 'admin', action: 'manage', description: 'Manage admin settings' },
  { name: 'admin.settings', module: 'admin', action: 'settings', description: 'Manage system settings' },
  { name: 'admin.audit', module: 'admin', action: 'audit', description: 'View audit logs' },
];

// Role definitions with permissions
const roles = [
  {
    name: 'SUPER_ADMIN',
    description: 'Super Administrator with full access',
    isSystem: true,
    permissions: permissions.map((p) => p.name), // All permissions
  },
  {
    name: 'ADMIN',
    description: 'Administrator with most access',
    isSystem: true,
    permissions: [
      'users.view', 'users.create', 'users.update', 'users.suspend',
      'roles.view', 'roles.create', 'roles.update',
      'permissions.view',
      'factories.view', 'factories.create', 'factories.update', 'factories.approve', 'factories.manage_members', 'factories.view_dashboard', 'factories.manage_settings', 'factories.manage_bank_info', 'factories.manage_legal_info',
      'stores.view', 'stores.create', 'stores.update', 'stores.approve',
      'organizations.view', 'organizations.create', 'organizations.update', 'organizations.approve', 'organizations.suspend', 'organizations.manage_members',
      'branches.view', 'branches.create', 'branches.update', 'branches.delete',
      'organization_documents.view', 'organization_documents.upload', 'organization_documents.delete', 'organization_documents.verify',
      'categories.view', 'categories.create', 'categories.update', 'categories.delete',
      'brands.view', 'brands.create', 'brands.update', 'brands.delete',
      'units.view', 'units.create', 'units.update', 'units.delete',
      'products.view', 'products.create', 'products.update', 'products.delete', 'products.manage_inventory',
      'orders.view', 'orders.update',
      'invoices.view', 'invoices.create', 'invoices.update', 'invoices.export',
      'payments.view', 'payments.verify', 'payments.reject',
      'inventory.view', 'inventory.update',
      'support.view', 'support.reply',
      'reports.view', 'reports.export',
      'admin.view', 'admin.manage', 'admin.settings', 'admin.audit',
    ],
  },
  {
    name: 'FACTORY',
    description: 'Factory owner or manager',
    isSystem: true,
    permissions: [
      'factories.view', 'factories.update', 'factories.manage_members', 'factories.view_dashboard', 'factories.manage_settings', 'factories.manage_bank_info', 'factories.manage_legal_info',
      'organizations.view', 'organizations.update', 'organizations.manage_members',
      'branches.view', 'branches.create', 'branches.update', 'branches.delete',
      'organization_documents.view', 'organization_documents.upload', 'organization_documents.delete',
      'categories.view',
      'brands.view',
      'units.view',
      'products.view', 'products.create', 'products.update', 'products.delete', 'products.manage_inventory',
      'orders.view', 'orders.update',
      'invoices.view', 'invoices.create', 'invoices.export',
      'inventory.view', 'inventory.update',
      'reports.view', 'reports.export',
    ],
  },
  {
    name: 'STORE',
    description: 'Store owner or manager',
    isSystem: true,
    permissions: [
      'organizations.view', 'organizations.update', 'organizations.manage_members',
      'branches.view', 'branches.create', 'branches.update', 'branches.delete',
      'organization_documents.view', 'organization_documents.upload', 'organization_documents.delete',
      'categories.view',
      'brands.view',
      'units.view',
      'products.view',
      'orders.view', 'orders.create', 'orders.cancel',
      'invoices.view',
      'payments.view',
      'support.view', 'support.create',
    ],
  },
  {
    name: 'VISITOR',
    description: 'Sales representative',
    isSystem: true,
    permissions: [
      'categories.view',
      'brands.view',
      'products.view',
      'orders.view', 'orders.create',
      'invoices.view',
      'support.view', 'support.create',
    ],
  },
  {
    name: 'SUPPORT',
    description: 'Support agent',
    isSystem: true,
    permissions: [
      'users.view',
      'factories.view',
      'stores.view',
      'organizations.view',
      'organization_documents.view',
      'categories.view',
      'brands.view',
      'products.view',
      'orders.view', 'orders.update',
      'invoices.view',
      'payments.view', 'payments.verify',
      'support.view', 'support.create', 'support.reply',
    ],
  },
  {
    name: 'FINANCE',
    description: 'Finance team member',
    isSystem: true,
    permissions: [
      'orders.view',
      'invoices.view', 'invoices.create', 'invoices.update', 'invoices.export',
      'payments.view', 'payments.verify', 'payments.reject',
      'reports.view', 'reports.export',
    ],
  },
];

async function main() {
  console.log('Seeding permissions...');

  // Create permissions
  for (const permission of permissions) {
    await prisma.permission.upsert({
      where: { name: permission.name },
      update: {},
      create: permission,
    });
  }

  console.log(`Created ${permissions.length} permissions`);

  console.log('Seeding roles...');

  // Create roles
  for (const role of roles) {
    const createdRole = await prisma.role.upsert({
      where: { name: role.name },
      update: { description: role.description },
      create: {
        name: role.name,
        description: role.description,
        isSystem: role.isSystem,
      },
    });

    // Assign permissions to role
    for (const permissionName of role.permissions) {
      const permission = await prisma.permission.findUnique({
        where: { name: permissionName },
      });

      if (permission) {
        await prisma.rolePermission.upsert({
          where: {
            roleId_permissionId: {
              roleId: createdRole.id,
              permissionId: permission.id,
            },
          },
          update: {},
          create: {
            roleId: createdRole.id,
            permissionId: permission.id,
          },
        });
      }
    }
  }

  console.log(`Created ${roles.length} roles`);

  // Create default super admin user
  const adminEmail = 'admin@b2b-platform.com';
  const existingAdmin = await prisma.user.findUnique({
    where: { email: adminEmail },
  });

  if (!existingAdmin) {
    const passwordHash = await argon2.hash('Admin123!', {
      type: argon2.argon2id,
      memoryCost: 65536,
      timeCost: 3,
      parallelism: 4,
    });

    const adminUser = await prisma.user.create({
      data: {
        email: adminEmail,
        passwordHash,
        firstName: 'Admin',
        lastName: 'User',
        status: 'ACTIVE',
        emailVerified: true,
      },
    });

    // Assign SUPER_ADMIN role
    const superAdminRole = await prisma.role.findUnique({
      where: { name: 'SUPER_ADMIN' },
    });

    if (superAdminRole) {
      await prisma.userRole.create({
        data: {
          userId: adminUser.id,
          roleId: superAdminRole.id,
        },
      });
    }

    console.log(`Created default admin user: ${adminEmail}`);
    console.log('Default password: Admin123!');
  }

  console.log('Seeding completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
