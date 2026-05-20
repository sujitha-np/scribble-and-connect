export interface chatInterface {
  // search: string;
  // password: string;
}
export interface chatRequestInterface {
  page?: number;
  search?: string;
  filter?: string;
  cursor?: string; // For cursor-based pagination
  departmentId?: string;
  quickAssistKeyword?: string;
}
export interface addContactInterfcae {
  firstname?: string;
  lastname?: string;
  phoneNumber?: string | number;
  email?: string;
}
