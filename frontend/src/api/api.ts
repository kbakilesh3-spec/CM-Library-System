import axiosClient from './axiosClient';
import {
  ApiResponse,
  PageResponse,
  AuthUser,
  Book,
  BookCopy,
  Member,
  IssueTransaction,
  CirculationReceipt,
  Reservation,
  Fine,
  Payment,
  Supplier,
  PurchaseOrder,
  InventoryAudit,
  DashboardStats,
  Notification,
  AuditLog,
  LibrarySetting,
  Holiday,
  Author,
  Publisher,
  Category,
  Branch,
  ShelfLocation,
  MembershipCard,
  BarcodePrintLabel,
  RoleType,
  UserStatus,
  CopyStatus,
  CopyCondition,
  TransactionStatus,
  FineStatus,
  POStatus,
  AuditStatus
} from '../types';

export const authApi = {
  login: async (email: string, password: string): Promise<AuthUser> => {
    const res = await axiosClient.post<ApiResponse<AuthUser>>('/api/v1/auth/login', { email, password });
    return res.data.data;
  },
  refreshToken: async (refreshToken: string): Promise<AuthUser> => {
    const res = await axiosClient.post<ApiResponse<AuthUser>>('/api/v1/auth/refresh-token', { refreshToken });
    return res.data.data;
  },
  logout: async (refreshToken?: string) => {
    await axiosClient.post('/api/v1/auth/logout', { refreshToken });
  },
  getCurrentUser: async () => {
    const res = await axiosClient.get<ApiResponse<any>>('/api/v1/auth/me');
    return res.data.data;
  },
  changePassword: async (currentPassword: string, newPassword: string) => {
    await axiosClient.post('/api/v1/auth/change-password', { currentPassword, newPassword });
  },
};

export const dashboardApi = {
  getStats: async (): Promise<DashboardStats> => {
    const res = await axiosClient.get<ApiResponse<DashboardStats>>('/api/v1/dashboard/stats');
    return res.data.data;
  },
};

export const bookApi = {
  search: async (params?: { search?: string; categoryId?: number; branchId?: number; language?: string; availableOnly?: boolean; page?: number; size?: number }) => {
    const res = await axiosClient.get<ApiResponse<PageResponse<Book>>>('/api/v1/books', { params });
    return res.data.data;
  },
  getById: async (id: number): Promise<Book> => {
    const res = await axiosClient.get<ApiResponse<Book>>(`/api/v1/books/${id}`);
    return res.data.data;
  },
  create: async (data: any): Promise<Book> => {
    const res = await axiosClient.post<ApiResponse<Book>>('/api/v1/books', data);
    return res.data.data;
  },
  update: async (id: number, data: any): Promise<Book> => {
    const res = await axiosClient.put<ApiResponse<Book>>(`/api/v1/books/${id}`, data);
    return res.data.data;
  },
  delete: async (id: number) => {
    await axiosClient.delete(`/api/v1/books/${id}`);
  },
  getRecent: async (limit = 6): Promise<Book[]> => {
    const res = await axiosClient.get<ApiResponse<Book[]>>('/api/v1/books/featured/recent', { params: { limit } });
    return res.data.data;
  },
  getPopular: async (limit = 6): Promise<Book[]> => {
    const res = await axiosClient.get<ApiResponse<Book[]>>('/api/v1/books/featured/popular', { params: { limit } });
    return res.data.data;
  },
  getSimilar: async (id: number, limit = 4): Promise<Book[]> => {
    const res = await axiosClient.get<ApiResponse<Book[]>>(`/api/v1/books/${id}/similar`, { params: { limit } });
    return res.data.data;
  },
  exportExcelUrl: () => '/api/v1/books/export/excel',
  importCsv: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await axiosClient.post<ApiResponse<number>>('/api/v1/books/import/csv', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return res.data.data;
  }
};

export const bookCopyApi = {
  getByBookId: async (bookId: number): Promise<BookCopy[]> => {
    const res = await axiosClient.get<ApiResponse<BookCopy[]>>(`/api/v1/book-copies/book/${bookId}`);
    return res.data.data;
  },
  search: async (params?: { search?: string; status?: CopyStatus; branchId?: number; page?: number; size?: number }) => {
    const res = await axiosClient.get<ApiResponse<PageResponse<BookCopy>>>('/api/v1/book-copies', { params });
    return res.data.data;
  },
  addCopies: async (data: any): Promise<BookCopy[]> => {
    const res = await axiosClient.post<ApiResponse<BookCopy[]>>('/api/v1/book-copies', data);
    return res.data.data;
  },
  updateStatus: async (id: number, params: { status?: CopyStatus; condition?: CopyCondition; shelfLocationId?: number }) => {
    const res = await axiosClient.patch<ApiResponse<BookCopy>>(`/api/v1/book-copies/${id}/status`, null, { params });
    return res.data.data;
  },
  getBarcodeLabel: async (copyId: number): Promise<BarcodePrintLabel> => {
    const res = await axiosClient.get<ApiResponse<BarcodePrintLabel>>(`/api/v1/book-copies/${copyId}/barcode-label`);
    return res.data.data;
  }
};

export const memberApi = {
  search: async (params?: { search?: string; type?: string; status?: string; page?: number; size?: number }) => {
    const res = await axiosClient.get<ApiResponse<PageResponse<Member>>>('/api/v1/members', { params });
    return res.data.data;
  },
  getById: async (id: number): Promise<Member> => {
    const res = await axiosClient.get<ApiResponse<Member>>(`/api/v1/members/${id}`);
    return res.data.data;
  },
  create: async (data: any): Promise<Member> => {
    const res = await axiosClient.post<ApiResponse<Member>>('/api/v1/members', data);
    return res.data.data;
  },
  update: async (id: number, data: any): Promise<Member> => {
    const res = await axiosClient.put<ApiResponse<Member>>(`/api/v1/members/${id}`, data);
    return res.data.data;
  },
  renew: async (id: number, extendMonths = 12): Promise<Member> => {
    const res = await axiosClient.post<ApiResponse<Member>>(`/api/v1/members/${id}/renew-membership`, null, { params: { extendMonths } });
    return res.data.data;
  },
  getCard: async (id: number): Promise<MembershipCard> => {
    const res = await axiosClient.get<ApiResponse<MembershipCard>>(`/api/v1/members/${id}/card`);
    return res.data.data;
  }
};

export const circulationApi = {
  issue: async (data: { memberIdentifier: string; copyIdentifier: string; customDueDate?: string; remarks?: string }): Promise<CirculationReceipt> => {
    const res = await axiosClient.post<ApiResponse<CirculationReceipt>>('/api/v1/circulation/issue', data);
    return res.data.data;
  },
  return: async (data: {
    identifier: string;
    condition?: CopyCondition;
    isLost?: boolean;
    isDamaged?: boolean;
    waiveFine?: boolean;
    waiverReason?: string;
    collectFineNow?: boolean;
    amountCollected?: number;
    paymentMethod?: string;
    paymentReference?: string;
    remarks?: string;
  }): Promise<CirculationReceipt> => {
    const res = await axiosClient.post<ApiResponse<CirculationReceipt>>('/api/v1/circulation/return', data);
    return res.data.data;
  },
  renew: async (identifier: string) => {
    const res = await axiosClient.post<ApiResponse<any>>('/api/v1/circulation/renew', { identifier });
    return res.data.data;
  },
  searchTransactions: async (params?: { search?: string; status?: TransactionStatus; memberId?: number; page?: number; size?: number }) => {
    const res = await axiosClient.get<ApiResponse<PageResponse<IssueTransaction>>>('/api/v1/circulation/transactions', { params });
    return res.data.data;
  },
  getMemberActiveIssues: async (memberId: number): Promise<IssueTransaction[]> => {
    const res = await axiosClient.get<ApiResponse<IssueTransaction[]>>(`/api/v1/circulation/member/${memberId}/active-issues`);
    return res.data.data;
  }
};

export const reservationApi = {
  search: async (params?: { search?: string; status?: string; page?: number; size?: number }) => {
    const res = await axiosClient.get<ApiResponse<PageResponse<Reservation>>>('/api/v1/reservations', { params });
    return res.data.data;
  },
  create: async (bookId: number, memberId?: number): Promise<Reservation> => {
    const res = await axiosClient.post<ApiResponse<Reservation>>('/api/v1/reservations', { bookId, memberId });
    return res.data.data;
  },
  cancel: async (id: number) => {
    await axiosClient.delete(`/api/v1/reservations/${id}`);
  }
};

export const fineApi = {
  search: async (params?: { search?: string; status?: FineStatus; page?: number; size?: number }) => {
    const res = await axiosClient.get<ApiResponse<PageResponse<Fine>>>('/api/v1/fines', { params });
    return res.data.data;
  },
  waive: async (fineId: number, waiverReason: string): Promise<Fine> => {
    const res = await axiosClient.post<ApiResponse<Fine>>('/api/v1/fines/waive', { fineId, waiverReason });
    return res.data.data;
  },
  pay: async (data: { fineId: number; amount: number; paymentMethod?: string; transactionReference?: string }): Promise<Payment> => {
    const res = await axiosClient.post<ApiResponse<Payment>>('/api/v1/payments', data);
    return res.data.data;
  },
  searchPayments: async (params?: { search?: string; page?: number; size?: number }) => {
    const res = await axiosClient.get<ApiResponse<PageResponse<Payment>>>('/api/v1/payments', { params });
    return res.data.data;
  }
};

export const acquisitionApi = {
  searchOrders: async (params?: { search?: string; status?: POStatus; page?: number; size?: number }) => {
    const res = await axiosClient.get<ApiResponse<PageResponse<PurchaseOrder>>>('/api/v1/acquisitions/orders', { params });
    return res.data.data;
  },
  createOrder: async (data: any): Promise<PurchaseOrder> => {
    const res = await axiosClient.post<ApiResponse<PurchaseOrder>>('/api/v1/acquisitions/orders', data);
    return res.data.data;
  },
  updateOrderStatus: async (id: number, status: POStatus): Promise<PurchaseOrder> => {
    const res = await axiosClient.patch<ApiResponse<PurchaseOrder>>(`/api/v1/acquisitions/orders/${id}/status`, null, { params: { status } });
    return res.data.data;
  },
  receiveOrder: async (id: number): Promise<PurchaseOrder> => {
    const res = await axiosClient.post<ApiResponse<PurchaseOrder>>(`/api/v1/acquisitions/orders/${id}/receive`);
    return res.data.data;
  },
  searchSuppliers: async (params?: { search?: string; page?: number; size?: number }) => {
    const res = await axiosClient.get<ApiResponse<PageResponse<Supplier>>>('/api/v1/suppliers', { params });
    return res.data.data;
  },
  getAllSuppliers: async (): Promise<Supplier[]> => {
    const res = await axiosClient.get<ApiResponse<Supplier[]>>('/api/v1/suppliers/active');
    return res.data.data;
  },
  createSupplier: async (data: any): Promise<Supplier> => {
    const res = await axiosClient.post<ApiResponse<Supplier>>('/api/v1/suppliers', data);
    return res.data.data;
  },
  updateSupplier: async (id: number, data: any): Promise<Supplier> => {
    const res = await axiosClient.put<ApiResponse<Supplier>>(`/api/v1/suppliers/${id}`, data);
    return res.data.data;
  }
};

export const inventoryApi = {
  searchAudits: async (params?: { search?: string; status?: AuditStatus; page?: number; size?: number }) => {
    const res = await axiosClient.get<ApiResponse<PageResponse<InventoryAudit>>>('/api/v1/inventory/audits', { params });
    return res.data.data;
  },
  startAudit: async (data: { branchId: number; notes?: string }): Promise<InventoryAudit> => {
    const res = await axiosClient.post<ApiResponse<InventoryAudit>>('/api/v1/inventory/audits', data);
    return res.data.data;
  },
  recordScan: async (id: number, barcode: string): Promise<InventoryAudit> => {
    const res = await axiosClient.post<ApiResponse<InventoryAudit>>(`/api/v1/inventory/audits/${id}/scan`, null, { params: { barcode } });
    return res.data.data;
  },
  completeAudit: async (id: number, notes?: string): Promise<InventoryAudit> => {
    const res = await axiosClient.post<ApiResponse<InventoryAudit>>(`/api/v1/inventory/audits/${id}/complete`, null, { params: { notes } });
    return res.data.data;
  }
};

export const entityApi = {
  getAuthors: async (params?: { search?: string; page?: number; size?: number }) => {
    const res = await axiosClient.get<ApiResponse<PageResponse<Author>>>('/api/v1/authors', { params });
    return res.data.data;
  },
  getAllAuthors: async (): Promise<Author[]> => {
    const res = await axiosClient.get<ApiResponse<Author[]>>('/api/v1/authors/all');
    return res.data.data;
  },
  createAuthor: async (data: any): Promise<Author> => {
    const res = await axiosClient.post<ApiResponse<Author>>('/api/v1/authors', data);
    return res.data.data;
  },
  getPublishers: async (params?: { search?: string; page?: number; size?: number }) => {
    const res = await axiosClient.get<ApiResponse<PageResponse<Publisher>>>('/api/v1/publishers', { params });
    return res.data.data;
  },
  getAllPublishers: async (): Promise<Publisher[]> => {
    const res = await axiosClient.get<ApiResponse<Publisher[]>>('/api/v1/publishers/all');
    return res.data.data;
  },
  createPublisher: async (data: any): Promise<Publisher> => {
    const res = await axiosClient.post<ApiResponse<Publisher>>('/api/v1/publishers', data);
    return res.data.data;
  },
  getCategories: async (params?: { search?: string; page?: number; size?: number }) => {
    const res = await axiosClient.get<ApiResponse<PageResponse<Category>>>('/api/v1/categories', { params });
    return res.data.data;
  },
  getActiveCategories: async (): Promise<Category[]> => {
    const res = await axiosClient.get<ApiResponse<Category[]>>('/api/v1/categories/active');
    return res.data.data;
  },
  createCategory: async (data: any): Promise<Category> => {
    const res = await axiosClient.post<ApiResponse<Category>>('/api/v1/categories', data);
    return res.data.data;
  },
  getBranches: async (): Promise<Branch[]> => {
    const res = await axiosClient.get<ApiResponse<Branch[]>>('/api/v1/branches');
    return res.data.data;
  },
  createBranch: async (data: any): Promise<Branch> => {
    const res = await axiosClient.post<ApiResponse<Branch>>('/api/v1/branches', data);
    return res.data.data;
  },
  getShelves: async (branchId?: number): Promise<ShelfLocation[]> => {
    const res = await axiosClient.get<ApiResponse<ShelfLocation[]>>('/api/v1/shelves', { params: { branchId } });
    return res.data.data;
  },
  createShelf: async (data: any): Promise<ShelfLocation> => {
    const res = await axiosClient.post<ApiResponse<ShelfLocation>>('/api/v1/shelves', data);
    return res.data.data;
  },
  deleteShelf: async (id: number) => {
    await axiosClient.delete(`/api/v1/shelves/${id}`);
  }
};

export const reportApi = {
  getDailyIssues: async (date?: string): Promise<IssueTransaction[]> => {
    const res = await axiosClient.get<ApiResponse<IssueTransaction[]>>('/api/v1/reports/daily-issues', { params: { date } });
    return res.data.data;
  },
  getOverdue: async (): Promise<IssueTransaction[]> => {
    const res = await axiosClient.get<ApiResponse<IssueTransaction[]>>('/api/v1/reports/overdue');
    return res.data.data;
  },
  getFines: async (): Promise<Fine[]> => {
    const res = await axiosClient.get<ApiResponse<Fine[]>>('/api/v1/reports/fines');
    return res.data.data;
  },
  overdueCsvUrl: () => '/api/v1/reports/overdue/csv',
  overduePdfUrl: () => '/api/v1/reports/overdue/pdf',
};

export const settingApi = {
  getAll: async (): Promise<LibrarySetting[]> => {
    const res = await axiosClient.get<ApiResponse<LibrarySetting[]>>('/api/v1/settings');
    return res.data.data;
  },
  update: async (key: string, value: string): Promise<LibrarySetting> => {
    const res = await axiosClient.put<ApiResponse<LibrarySetting>>(`/api/v1/settings/${key}`, null, { params: { value } });
    return res.data.data;
  },
  getHolidays: async (): Promise<Holiday[]> => {
    const res = await axiosClient.get<ApiResponse<Holiday[]>>('/api/v1/settings/holidays');
    return res.data.data;
  },
  createHoliday: async (data: any): Promise<Holiday> => {
    const res = await axiosClient.post<ApiResponse<Holiday>>('/api/v1/settings/holidays', data);
    return res.data.data;
  },
  deleteHoliday: async (id: number) => {
    await axiosClient.delete(`/api/v1/settings/holidays/${id}`);
  },
  getAuditLogs: async (params?: { search?: string; action?: string; entityName?: string; page?: number; size?: number }) => {
    const res = await axiosClient.get<ApiResponse<PageResponse<AuditLog>>>('/api/v1/audit-logs', { params });
    return res.data.data;
  },
  getUsers: async (params?: { search?: string; page?: number; size?: number }) => {
    const res = await axiosClient.get<ApiResponse<PageResponse<any>>>('/api/v1/users', { params });
    return res.data.data;
  },
  createUser: async (data: any) => {
    const res = await axiosClient.post<ApiResponse<any>>('/api/v1/users', data);
    return res.data.data;
  },
  updateUserStatus: async (id: number, status: UserStatus) => {
    const res = await axiosClient.patch<ApiResponse<any>>(`/api/v1/users/${id}/status`, null, { params: { status } });
    return res.data.data;
  },
  deleteUser: async (id: number) => {
    await axiosClient.delete(`/api/v1/users/${id}`);
  }
};

export const notificationApi = {
  getMyNotifications: async (): Promise<Notification[]> => {
    const res = await axiosClient.get<ApiResponse<Notification[]>>('/api/v1/notifications');
    return res.data.data;
  },
  getUnreadCount: async (): Promise<number> => {
    const res = await axiosClient.get<ApiResponse<number>>('/api/v1/notifications/unread-count');
    return res.data.data;
  },
  markAsRead: async (id: number) => {
    await axiosClient.patch(`/api/v1/notifications/${id}/read`);
  },
  markAllAsRead: async () => {
    await axiosClient.post('/api/v1/notifications/read-all');
  }
};

export const memberPortalApi = {
  getSummary: async () => {
    const res = await axiosClient.get<ApiResponse<any>>('/api/v1/member-portal/summary');
    return res.data.data;
  },
  getMyLoans: async (): Promise<IssueTransaction[]> => {
    const res = await axiosClient.get<ApiResponse<IssueTransaction[]>>('/api/v1/member-portal/my-loans');
    return res.data.data;
  },
  renewLoan: async (identifier: string) => {
    const res = await axiosClient.post<ApiResponse<any>>('/api/v1/member-portal/renew-loan', { identifier });
    return res.data.data;
  },
  getMyReservations: async (): Promise<Reservation[]> => {
    const res = await axiosClient.get<ApiResponse<Reservation[]>>('/api/v1/member-portal/my-reservations');
    return res.data.data;
  },
  reserve: async (bookId: number): Promise<Reservation> => {
    const res = await axiosClient.post<ApiResponse<Reservation>>('/api/v1/member-portal/reserve', null, { params: { bookId } });
    return res.data.data;
  },
  cancelReservation: async (id: number) => {
    await axiosClient.delete(`/api/v1/member-portal/cancel-reservation/${id}`);
  },
  getMyFines: async (): Promise<Fine[]> => {
    const res = await axiosClient.get<ApiResponse<Fine[]>>('/api/v1/member-portal/my-fines');
    return res.data.data;
  },
  getMyCard: async (): Promise<MembershipCard> => {
    const res = await axiosClient.get<ApiResponse<MembershipCard>>('/api/v1/member-portal/my-card');
    return res.data.data;
  },
  getRecommendations: async (limit = 6): Promise<Book[]> => {
    const res = await axiosClient.get<ApiResponse<Book[]>>('/api/v1/member-portal/recommendations', { params: { limit } });
    return res.data.data;
  }
};
