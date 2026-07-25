// Permission format: module.action
// Example: products.view, orders.create

export const PERMISSIONS = {
  // Auth
  AUTH_LOGIN: 'auth.login',
  AUTH_REGISTER: 'auth.register',
  AUTH_LOGOUT: 'auth.logout',

  // Users
  USERS_VIEW: 'users.view',
  USERS_CREATE: 'users.create',
  USERS_UPDATE: 'users.update',
  USERS_DELETE: 'users.delete',
  USERS_SUSPEND: 'users.suspend',

  // Roles
  ROLES_VIEW: 'roles.view',
  ROLES_CREATE: 'roles.create',
  ROLES_UPDATE: 'roles.update',
  ROLES_DELETE: 'roles.delete',

  // Permissions
  PERMISSIONS_VIEW: 'permissions.view',
  PERMISSIONS_MANAGE: 'permissions.manage',

  // Factories
  FACTORIES_VIEW: 'factories.view',
  FACTORIES_CREATE: 'factories.create',
  FACTORIES_UPDATE: 'factories.update',
  FACTORIES_DELETE: 'factories.delete',
  FACTORIES_APPROVE: 'factories.approve',

  // Stores
  STORES_VIEW: 'stores.view',
  STORES_CREATE: 'stores.create',
  STORES_UPDATE: 'stores.update',
  STORES_DELETE: 'stores.delete',
  STORES_APPROVE: 'stores.approve',

  // Organizations
  ORGANIZATIONS_VIEW: 'organizations.view',
  ORGANIZATIONS_CREATE: 'organizations.create',
  ORGANIZATIONS_UPDATE: 'organizations.update',
  ORGANIZATIONS_DELETE: 'organizations.delete',
  ORGANIZATIONS_APPROVE: 'organizations.approve',
  ORGANIZATIONS_MANAGE_MEMBERS: 'organizations.manage_members',
  ORGANIZATIONS_SUSPEND: 'organizations.suspend',

  // Branches
  BRANCHES_VIEW: 'branches.view',
  BRANCHES_CREATE: 'branches.create',
  BRANCHES_UPDATE: 'branches.update',
  BRANCHES_DELETE: 'branches.delete',

  // Organization Documents
  ORGANIZATION_DOCUMENTS_VIEW: 'organization_documents.view',
  ORGANIZATION_DOCUMENTS_UPLOAD: 'organization_documents.upload',
  ORGANIZATION_DOCUMENTS_DELETE: 'organization_documents.delete',
  ORGANIZATION_DOCUMENTS_VERIFY: 'organization_documents.verify',

  // Categories
  CATEGORIES_VIEW: 'categories.view',
  CATEGORIES_CREATE: 'categories.create',
  CATEGORIES_UPDATE: 'categories.update',
  CATEGORIES_DELETE: 'categories.delete',

  // Brands
  BRANDS_VIEW: 'brands.view',
  BRANDS_CREATE: 'brands.create',
  BRANDS_UPDATE: 'brands.update',
  BRANDS_DELETE: 'brands.delete',

  // Units
  UNITS_VIEW: 'units.view',
  UNITS_CREATE: 'units.create',
  UNITS_UPDATE: 'units.update',
  UNITS_DELETE: 'units.delete',

  // Products
  PRODUCTS_VIEW: 'products.view',
  PRODUCTS_CREATE: 'products.create',
  PRODUCTS_UPDATE: 'products.update',
  PRODUCTS_DELETE: 'products.delete',
  PRODUCTS_MANAGE_INVENTORY: 'products.manage_inventory',

  // Orders
  ORDERS_VIEW: 'orders.view',
  ORDERS_CREATE: 'orders.create',
  ORDERS_UPDATE: 'orders.update',
  ORDERS_CANCEL: 'orders.cancel',

  // Invoices
  INVOICES_VIEW: 'invoices.view',
  INVOICES_CREATE: 'invoices.create',
  INVOICES_UPDATE: 'invoices.update',
  INVOICES_EXPORT: 'invoices.export',

  // Payments
  PAYMENTS_VIEW: 'payments.view',
  PAYMENTS_VERIFY: 'payments.verify',
  PAYMENTS_REJECT: 'payments.reject',

  // Inventory
  INVENTORY_VIEW: 'inventory.view',
  INVENTORY_UPDATE: 'inventory.update',

  // Support
  SUPPORT_VIEW: 'support.view',
  SUPPORT_CREATE: 'support.create',
  SUPPORT_REPLY: 'support.reply',

  // Reports
  REPORTS_VIEW: 'reports.view',
  REPORTS_EXPORT: 'reports.export',

  // Admin
  ADMIN_VIEW: 'admin.view',
  ADMIN_MANAGE: 'admin.manage',
  ADMIN_SETTINGS: 'admin.settings',
  ADMIN_AUDIT: 'admin.audit',
} as const;

export const ROLES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  ADMIN: 'ADMIN',
  FACTORY_OWNER: 'FACTORY_OWNER',
  FACTORY_MANAGER: 'FACTORY_MANAGER',
  STORE_OWNER: 'STORE_OWNER',
  STORE_MANAGER: 'STORE_MANAGER',
  VISITOR: 'VISITOR',
  SUPPORT_AGENT: 'SUPPORT_AGENT',
  VIEWER: 'VIEWER',
} as const;

export const AUDIT_ACTIONS = {
  USER_CREATED: 'USER_CREATED',
  USER_REGISTERED: 'USER_REGISTERED',
  USER_LOGIN: 'USER_LOGIN',
  USER_LOGOUT: 'USER_LOGOUT',
  USER_UPDATED: 'USER_UPDATED',
  USER_DELETED: 'USER_DELETED',
  USER_SUSPENDED: 'USER_SUSPENDED',
  USER_ACTIVATED: 'USER_ACTIVATED',
  ACCOUNT_LOCKED: 'ACCOUNT_LOCKED',
  PASSWORD_CHANGED: 'PASSWORD_CHANGED',
  PASSWORD_RESET: 'PASSWORD_RESET',
  ROLE_CREATED: 'ROLE_CREATED',
  ROLE_UPDATED: 'ROLE_UPDATED',
  ROLE_DELETED: 'ROLE_DELETED',
  PERMISSION_CHANGED: 'PERMISSION_CHANGED',
  FACTORY_APPROVED: 'FACTORY_APPROVED',
  FACTORY_REJECTED: 'FACTORY_REJECTED',
  STORE_APPROVED: 'STORE_APPROVED',
  STORE_REJECTED: 'STORE_REJECTED',
  PRODUCT_CREATED: 'PRODUCT_CREATED',
  PRODUCT_UPDATED: 'PRODUCT_UPDATED',
  PRODUCT_PRICE_CHANGED: 'PRODUCT_PRICE_CHANGED',
  ORDER_CREATED: 'ORDER_CREATED',
  ORDER_STATUS_CHANGED: 'ORDER_STATUS_CHANGED',
  INVOICE_ISSUED: 'INVOICE_ISSUED',
  PAYMENT_RECEIVED: 'PAYMENT_RECEIVED',
  PAYMENT_VERIFIED: 'PAYMENT_VERIFIED',
  PAYMENT_REJECTED: 'PAYMENT_REJECTED',
} as const;
