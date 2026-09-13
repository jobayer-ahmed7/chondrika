import { Model } from 'mongoose';
import { USER_ROLE } from './user.constant';

export interface IUser {
  name: string;
  email: string;
  password?: string;
  role: 'admin' | 'customer';
  authProvider?: 'local' | 'google';
  avatar?: string;
  otp?: string;
  otpExpiry?: Date;
  isVerified: boolean;
}

export interface UserModel extends Model<IUser> {
  isUserExistsByCustomId(id: string): Promise<IUser>;
  isPasswordMatched(
    plainTextPassword: string,
    hashedPassword: string,
  ): Promise<boolean>;
  isJWTIssuedBeforePasswordChanged(
    passwordChangedTimestamp: Date,
    jwtIssuedTimestamp: number,
  ): boolean;
}

export type TUserRole = keyof typeof USER_ROLE;


// {
//   name: "John Doe",;
//   email: "jobayerahmed.dev@gmail.com";
//   password: "password123";
//   role:   'customer';
//   isVerified: false;
// }