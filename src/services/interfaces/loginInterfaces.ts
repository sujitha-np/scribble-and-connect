export interface loginInterface {
  email: string;
  password: string;
}
export interface sendOtpInterface {
  email: string;
}
export interface verifyOtpInterface {
  email: string;
  otp: string;
}
export interface resetPasswrdInterfaces {
  confirmPassword: string;
  password: string;
  token?: null;
  userId: string;
}
