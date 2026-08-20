export type RoleType = 'SUPER_ADMIN' | 'LIBRARIAN' | 'ASSISTANT_LIBRARIAN' | 'MEMBER';
export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'LOCKED' | 'SUSPENDED';
export type MemberType = 'STUDENT' | 'FACULTY' | 'RESEARCHER' | 'STAFF' | 'PUBLIC';
export type MemberStatus = 'ACTIVE' | 'SUSPENDED' | 'EXPIRED' | 'CANCELLED';
export type CopyCondition = 'NEW' | 'GOOD' | 'FAIR' | 'POOR' | 'DAMAGED';
export type CopyStatus = 'AVAILABLE' | 'ISSUED' | 'RESERVED' | 'LOST' | 'DAMAGED' | 'REPAIR' | 'ARCHIVED';
export type TransactionStatus = 'ISSUED' | 'RETURNED' | 'OVERDUE' | 'LOST' | 'DAMAGED';
export type FineReason = 'OVERDUE' | 'LOST_BOOK' | 'DAMAGED_BOOK' | 'MANUAL_ADJUSTMENT';
export type FineStatus = 'PENDING' | 'PARTIALLY_PAID' | 'PAID' | 'WAIVED';
export type PaymentMethod = 'CASH' | 'CREDIT_CARD' | 'DEBIT_CARD' | 'UPI' | 'NET_BANKING' | 'WAIVED';
export type POStatus = 'DRAFT' | 'SUBMITTED' | 'APPROVED' | 'RECEIVED' | 'CANCELLED';
export type AuditStatus = 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
export type NotificationType = 'BOOK_ISSUED' | 'BOOK_RETURNED' | 'DUE_REMINDER' | 'OVERDUE' | 'FINE_GENERATED' | 'FINE_PAID' | 'RESERVATION_READY' | 'RESERVATION_CANCELLED' | 'MEMBERSHIP_EXPIRING' | 'SYSTEM';

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  timestamp: string;
}

export interface PageResponse<T> {
  content: T[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}

export interface AuthUser {
  userId: number;
  email: string;
  firstName: string;
  lastName: string;
  role: RoleType;
  memberId?: number;
  memberCode?: string;
  profileImage?: string;
  accessToken: string;
  refreshToken: string;
}

export interface Author {
  id: number;
  name: string;
  biography?: string;
  country?: string;
  photoUrl?: string;
  createdAt?: string;
}

export interface Publisher {
  id: number;
  name: string;
  website?: string;
  email?: string;
  phone?: string;
  address?: string;
  createdAt?: string;
}

export interface Category {
  id: number;
  name: string;
  code: string;
  description?: string;
  parentId?: number;
  parentName?: string;
  active?: boolean;
  bookCount?: number;
}

export interface Branch {
  id: number;
  name: string;
  code: string;
  address?: string;
  phone?: string;
  email?: string;
  managerName?: string;
  openingTime?: string;
  closingTime?: string;
  status?: string;
  bookCount?: number;
}

export interface ShelfLocation {
  id: number;
  branchId: number;
  branchName?: string;
  floor: string;
  section: string;
  rack: string;
  shelf: string;
  description?: string;
  capacity?: number;
  fullLocation?: string;
}

export interface Book {
  id: number;
  isbn: string;
  title: string;
  subtitle?: string;
  publisherId?: number;
  publisherName?: string;
  publicationYear?: number;
  edition?: string;
  language: string;
  categoryId?: number;
  categoryName?: string;
  subject?: string;
  description?: string;
  pages?: number;
  price?: number;
  coverImage?: string;
  branchId?: number;
  branchName?: string;
  authors?: Author[];
  totalCopies: number;
  availableCopies: number;
  issuedCopies: number;
  reservedCopies: number;
  damagedCopies: number;
  lostCopies: number;
  status: string;
  createdAt?: string;
}

export interface BookCopy {
  id: number;
  bookId: number;
  bookTitle: string;
  bookIsbn: string;
  accessionNumber: string;
  barcode: string;
  qrCode: string;
  purchaseDate?: string;
  purchasePrice?: number;
  shelfLocationId?: number;
  shelfLocationName?: string;
  condition: CopyCondition;
  status: CopyStatus;
  branchId?: number;
  branchName?: string;
  createdAt?: string;
}

export interface Member {
  id: number;
  userId?: number;
  memberCode: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phone?: string;
  gender?: string;
  dateOfBirth?: string;
  address?: string;
  department?: string;
  course?: string;
  yearOfStudy?: string;
  semester?: string;
  section?: string;
  membershipType: MemberType;
  startDate: string;
  expiryDate: string;
  maxBooksAllowed: number;
  status: MemberStatus;
  profileImage?: string;
  barcode: string;
  qrCode: string;
  branchId?: number;
  branchName?: string;
  activeLoansCount?: number;
  totalFinesPending?: number;
  createdAt?: string;
}

export interface IssueTransaction {
  id: number;
  transactionNumber: string;
  memberId: number;
  memberCode: string;
  memberName: string;
  memberEmail: string;
  memberPhone?: string;
  bookCopyId: number;
  bookTitle: string;
  bookIsbn: string;
  accessionNumber: string;
  barcode: string;
  shelfLocation?: string;
  issuedByUserId: number;
  issuedByUserName: string;
  issueDate: string;
  dueDate: string;
  returnDate?: string;
  renewalCount: number;
  maxRenewals: number;
  status: TransactionStatus;
  overdue: boolean;
  overdueDays?: number;
  estimatedFine?: number;
  remarks?: string;
  createdAt?: string;
}

export interface CirculationReceipt {
  receiptType: 'ISSUE' | 'RETURN' | 'RENEWAL';
  transactionNumber: string;
  libraryName: string;
  branchName: string;
  memberCode: string;
  memberName: string;
  memberEmail: string;
  bookTitle: string;
  bookIsbn: string;
  accessionNumber: string;
  issueDate: string;
  dueDate: string;
  returnDate?: string;
  overdueDays?: number;
  fineCharged?: number;
  finePaid?: number;
  fineWaived?: number;
  operatorName: string;
  generatedAt: string;
}

export interface Reservation {
  id: number;
  bookId: number;
  bookTitle: string;
  bookIsbn: string;
  bookCover?: string;
  memberId: number;
  memberCode: string;
  memberName: string;
  reservationDate: string;
  expiryDate: string;
  priorityQueueNo: number;
  status: string;
  allocatedCopyId?: number;
  allocatedCopyAccession?: string;
  notifiedAt?: string;
  createdAt?: string;
}

export interface Fine {
  id: number;
  memberId: number;
  memberCode: string;
  memberName: string;
  memberEmail: string;
  issueTransactionId?: number;
  transactionNumber?: string;
  bookTitle?: string;
  amount: number;
  balance: number;
  reason: FineReason;
  status: FineStatus;
  waivedByUserName?: string;
  waiverReason?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Payment {
  id: number;
  fineId: number;
  memberId: number;
  memberCode: string;
  memberName: string;
  amountPaid: number;
  paymentMethod: PaymentMethod;
  transactionReference?: string;
  receiptNumber: string;
  collectedByUserName: string;
  paymentDate: string;
  createdAt: string;
}

export interface Supplier {
  id: number;
  companyName: string;
  contactPerson?: string;
  email?: string;
  phone?: string;
  address?: string;
  taxId?: string;
  bankDetails?: string;
  status: string;
  createdAt?: string;
}

export interface PurchaseItem {
  id?: number;
  bookTitle: string;
  isbn?: string;
  publisherId?: number;
  publisherName?: string;
  quantity: number;
  unitPrice: number;
  receivedQuantity?: number;
  totalPrice?: number;
}

export interface PurchaseOrder {
  id: number;
  poNumber: string;
  supplierId: number;
  supplierName: string;
  orderDate: string;
  expectedDate?: string;
  receivedDate?: string;
  totalAmount: number;
  discount: number;
  tax: number;
  finalAmount: number;
  fundingSource?: string;
  status: POStatus;
  createdByUserName: string;
  items: PurchaseItem[];
  createdAt: string;
}

export interface InventoryAudit {
  id: number;
  auditCode: string;
  branchId: number;
  branchName: string;
  initiatedByUserName: string;
  startDate: string;
  endDate?: string;
  totalScanned: number;
  matchedCount: number;
  missingCount: number;
  damagedCount: number;
  status: AuditStatus;
  notes?: string;
  createdAt: string;
}

export interface DashboardStats {
  totalBooks: number;
  availableBooks: number;
  issuedBooks: number;
  overdueBooks: number;
  totalMembers: number;
  activeMembers: number;
  totalReservations: number;
  pendingReturns: number;
  totalFines: number;
  collectedFines: number;
  pendingFines: number;
  lostBooks: number;
  damagedBooks: number;
  totalBranches: number;
  monthlyCirculation: { name: string; value: number; secondaryValue?: number }[];
  categoryDistribution: { name: string; value: number }[];
  mostBorrowedBooks: { title: string; isbn: string; borrowCount: number; available: number }[];
  fineCollectionTrend: { name: string; value: number }[];
}

export interface Notification {
  id: number;
  userId?: number;
  memberId?: number;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  readAt?: string;
  createdAt: string;
}

export interface AuditLog {
  id: number;
  userId?: number;
  userEmail?: string;
  action: string;
  entityName: string;
  entityId?: string;
  description?: string;
  ipAddress?: string;
  oldValue?: string;
  newValue?: string;
  timestamp: string;
}

export interface LibrarySetting {
  id: number;
  settingKey: string;
  settingValue: string;
  category: string;
  description?: string;
  updatedAt?: string;
}

export interface Holiday {
  id: number;
  name: string;
  holidayDate: string;
  isRecurring?: boolean;
  description?: string;
  createdAt?: string;
}

export interface MembershipCard {
  libraryName: string;
  memberCode: string;
  fullName: string;
  email: string;
  phone?: string;
  department?: string;
  membershipType: string;
  validUntil: string;
  profileImage?: string;
  barcodeBase64: string;
  qrCodeBase64: string;
  branchName: string;
}

export interface BarcodePrintLabel {
  title: string;
  author: string;
  accessionNumber: string;
  barcodeBase64: string;
  qrCodeBase64: string;
  shelfLocation: string;
  branchName: string;
}
