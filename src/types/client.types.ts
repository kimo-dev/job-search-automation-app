export type AuthCardProps = {
    title: string;
    description: string;
    children: React.ReactNode;
    footer: React.ReactNode;
}

export type LoginResponse = {
  success: true;
  message: string;
  user: {
    id: string | number;
    email: string;
    role: string;
    first_name?: string;
    last_name?: string;
  };
};

export type RegisterResponse = {
  success: true;
  message: string;
  user: {
    id: string | number;
    email: string;
    first_name: string;
    last_name: string;
  };
};