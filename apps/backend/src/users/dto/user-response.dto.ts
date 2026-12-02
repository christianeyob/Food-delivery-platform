// src/users/dto/user-response.dto.ts
export class UserResponseDto {
  id!: string;
  email!: string;
  name!: string | null;
  phone!: string | null;
  addressLine1!: string | null;
  addressLine2!: string | null;
  city!: string | null;
  postalCode!: string | null;
  role!: string;
  emailVerified!: boolean;
  createdAt!: Date;
  updatedAt!: Date;
}