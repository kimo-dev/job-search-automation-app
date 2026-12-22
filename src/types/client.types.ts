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

export type Field = {
  name: string;
  label: string;
  type?: "text" | "number" | "date" | "textarea" | "select" | "checkbox";
  required?: boolean;
  options?: string[];
};


export type ResourcePageProps = {
  title: string;
  endpoint: string;
  fields: Field[];
};

export type ResourceResponse<T> = {
  success: boolean;
  data: T[];
  message?: string;
};

export type CVResourceResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
};

export type Cv = { id: string; fileName?: string; fileSize?: number; parsedAt?: string };
